import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireEditorSession } from "@/lib/api-auth";
import { appendAudit, mutateDb } from "@/lib/storage";
import { childSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const { session, error } = await requireEditorSession();
  if (error) return error;

  try {
    const parsed = childSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
    }

    const children = await mutateDb((db) => {
      db.children.unshift({
        id: `ch-${crypto.randomUUID().slice(0, 8)}`,
        ...parsed.data,
        updatedAt: new Date().toISOString(),
      });
      appendAudit(db, {
        userId: session.uid,
        userName: session.name,
        userRole: session.role,
        action: "create",
        section: "Parrainage",
        summary: `Profil ajouté (pseudonyme) : ${parsed.data.pseudonym.fr}`,
      });
      return db.children;
    });

    return NextResponse.json({ ok: true, children }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Création impossible." }, { status: 400 });
  }
}

export async function PUT(req: Request) {
  const { session, error } = await requireEditorSession();
  if (error) return error;

  try {
    const parsed = childSchema.safeParse(await req.json());
    if (!parsed.success || !parsed.data.id) {
      return NextResponse.json({ error: "Données invalides." }, { status: 400 });
    }

    const children = await mutateDb((db) => {
      const idx = db.children.findIndex((c) => c.id === parsed.data.id);
      if (idx < 0) return null;
      db.children[idx] = {
        ...db.children[idx],
        ...parsed.data,
        id: db.children[idx].id,
        updatedAt: new Date().toISOString(),
      };
      appendAudit(db, {
        userId: session.uid,
        userName: session.name,
        userRole: session.role,
        action: "update",
        section: "Parrainage",
        summary: `Profil modifié : ${parsed.data.pseudonym.fr}`,
      });
      return db.children;
    });

    if (!children) return NextResponse.json({ error: "Profil introuvable." }, { status: 404 });
    return NextResponse.json({ ok: true, children });
  } catch {
    return NextResponse.json({ error: "Mise à jour impossible." }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  const { session, error } = await requireEditorSession();
  if (error) return error;

  const id = new URL(req.url).searchParams.get("id")?.trim();
  if (!id) return NextResponse.json({ error: "ID manquant." }, { status: 400 });

  const children = await mutateDb((db) => {
    const target = db.children.find((c) => c.id === id);
    db.children = db.children.filter((c) => c.id !== id);
    if (target) {
      appendAudit(db, {
        userId: session.uid,
        userName: session.name,
        userRole: session.role,
        action: "delete",
        section: "Parrainage",
        summary: `Profil retiré : ${target.pseudonym.fr}`,
      });
    }
    return db.children;
  });

  return NextResponse.json({ ok: true, children });
}
