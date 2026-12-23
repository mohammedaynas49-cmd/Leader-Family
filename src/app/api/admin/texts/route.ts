import { NextResponse } from "next/server";
import { z } from "zod";
import { requireEditorSession } from "@/lib/api-auth";
import { appendAudit, mutateDb } from "@/lib/storage";
import { siteTextEntrySchema } from "@/lib/validation";

const batchSchema = z.object({
  entries: z.array(siteTextEntrySchema).min(1).max(200),
});

export async function PUT(req: Request) {
  const { session, error } = await requireEditorSession();
  if (error) return error;

  try {
    const raw = await req.json();
    const parsedBatch = batchSchema.safeParse(raw);
    const items = parsedBatch.success
      ? parsedBatch.data.entries
      : [siteTextEntrySchema.parse(raw)];

    const now = new Date().toISOString();
    const updated = await mutateDb((db) => {
      for (const entry of items) {
        const idx = db.texts.findIndex((t) => t.key === entry.key);
        if (idx >= 0) {
          db.texts[idx] = { ...entry, updatedAt: now };
        } else {
          db.texts.push({ ...entry, updatedAt: now });
        }
      }
      appendAudit(db, {
        userId: session.uid,
        userName: session.name,
        userRole: session.role,
        action: "update",
        section: "Textes du site",
        summary:
          items.length === 1
            ? `Texte modifié : ${items[0].key}`
            : `${items.length} textes FR/AR enregistrés`,
      });
      return db.texts;
    });

    return NextResponse.json({ ok: true, texts: updated });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Données invalides.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function POST(req: Request) {
  const { session, error } = await requireEditorSession();
  if (error) return error;

  try {
    const parsed = siteTextEntrySchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Clé invalide." },
        { status: 400 }
      );
    }

    const entry = parsed.data;
    const result = await mutateDb((db) => {
      if (db.texts.some((t) => t.key === entry.key)) {
        return { conflict: true as const, texts: db.texts };
      }
      db.texts.push({ ...entry, updatedAt: new Date().toISOString() });
      appendAudit(db, {
        userId: session.uid,
        userName: session.name,
        userRole: session.role,
        action: "create",
        section: "Textes du site",
        summary: `Nouvelle clé ajoutée : ${entry.key}`,
      });
      return { conflict: false as const, texts: db.texts };
    });

    if (result.conflict) {
      return NextResponse.json({ error: "Cette clé existe déjà." }, { status: 409 });
    }
    return NextResponse.json({ ok: true, texts: result.texts }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Impossible d'ajouter le texte." }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  const { session, error } = await requireEditorSession();
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const key = searchParams.get("key")?.trim();
  if (!key) return NextResponse.json({ error: "Clé manquante." }, { status: 400 });

  const texts = await mutateDb((db) => {
    const before = db.texts.length;
    db.texts = db.texts.filter((t) => t.key !== key);
    if (db.texts.length < before) {
      appendAudit(db, {
        userId: session.uid,
        userName: session.name,
        userRole: session.role,
        action: "delete",
        section: "Textes du site",
        summary: `Clé supprimée : ${key}`,
      });
    }
    return db.texts;
  });

  return NextResponse.json({ ok: true, texts });
}
