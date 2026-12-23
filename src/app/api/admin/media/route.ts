import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireEditorSession } from "@/lib/api-auth";
import { sanitizeImageSrc } from "@/lib/i18n";
import { appendAudit, mutateDb } from "@/lib/storage";

const ALLOWED_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_UPLOAD_BYTES = 1.8 * 1024 * 1024; // 1.8MB safe for KV / JSON serverless

const externalUrlSchema = z.object({
  name: z.string().trim().min(1).max(120),
  url: z.string().trim().url().refine((u) => u.startsWith("https://"), "HTTPS requis"),
  altFr: z.string().trim().max(240).default(""),
  altAr: z.string().trim().max(240).default(""),
});

export async function POST(req: Request) {
  const { session, error } = await requireEditorSession();
  if (error) return error;

  const contentType = req.headers.get("content-type") || "";
  try {
    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file");
      const altFr = String(formData.get("altFr") || "").trim();
      const altAr = String(formData.get("altAr") || "").trim();

      if (!(file instanceof File)) {
        return NextResponse.json({ error: "Aucun fichier fourni." }, { status: 400 });
      }
      if (!ALLOWED_MIME.has(file.type)) {
        return NextResponse.json(
          { error: "Format non pris en charge (JPG, PNG ou WebP uniquement)." },
          { status: 400 }
        );
      }
      if (file.size > MAX_UPLOAD_BYTES) {
        return NextResponse.json(
          { error: "Image trop lourde (max 1,8 Mo). Compressez-la ou utilisez une URL HTTPS." },
          { status: 400 }
        );
      }

      const buf = Buffer.from(await file.arrayBuffer());
      const dataUrl = `data:${file.type};base64,${buf.toString("base64")}`;
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 80);

      const result = await mutateDb((db) => {
        const asset = {
          id: `med-${crypto.randomUUID().slice(0, 8)}`,
          name: safeName,
          url: dataUrl,
          alt: { fr: altFr || safeName, ar: altAr || altFr || safeName },
          source: "upload" as const,
          mimeType: file.type,
          sizeBytes: file.size,
          createdAt: new Date().toISOString(),
        };
        db.media.unshift(asset);
        appendAudit(db, {
          userId: session.uid,
          userName: session.name,
          userRole: session.role,
          action: "create",
          section: "Médiathèque",
          summary: `Image importée : ${safeName}`,
        });
        return { media: db.media, asset };
      });

      return NextResponse.json({ ok: true, ...result }, { status: 201 });
    }

    const parsed = externalUrlSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "URL invalide." },
        { status: 400 }
      );
    }

    const result = await mutateDb((db) => {
      const asset = {
        id: `med-${crypto.randomUUID().slice(0, 8)}`,
        name: parsed.data.name,
        url: sanitizeImageSrc(parsed.data.url),
        alt: {
          fr: parsed.data.altFr || parsed.data.name,
          ar: parsed.data.altAr || parsed.data.altFr || parsed.data.name,
        },
        source: "external" as const,
        createdAt: new Date().toISOString(),
      };
      db.media.unshift(asset);
      appendAudit(db, {
        userId: session.uid,
        userName: session.name,
        userRole: session.role,
        action: "create",
        section: "Médiathèque",
        summary: `Image externe ajoutée : ${parsed.data.name}`,
      });
      return { media: db.media, asset };
    });

    return NextResponse.json({ ok: true, ...result }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Import impossible." }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const { session, error } = await requireEditorSession();
  if (error) return error;

  const id = new URL(req.url).searchParams.get("id")?.trim();
  if (!id) return NextResponse.json({ error: "ID manquant." }, { status: 400 });

  const outcome = await mutateDb((db) => {
    const target = db.media.find((m) => m.id === id);
    if (!target) return { notFound: true as const, media: db.media };
    if (target.source === "builtin") return { protected: true as const, media: db.media };
    db.media = db.media.filter((m) => m.id !== id);
    appendAudit(db, {
      userId: session.uid,
      userName: session.name,
      userRole: session.role,
      action: "delete",
      section: "Médiathèque",
      summary: `Média supprimé : ${target.name}`,
    });
    return { media: db.media };
  });

  if ("notFound" in outcome) return NextResponse.json({ error: "Introuvable." }, { status: 404 });
  if ("protected" in outcome) {
    return NextResponse.json(
      { error: "Les photos intégrées d'origine ne peuvent pas être supprimées." },
      { status: 400 }
    );
  }
  return NextResponse.json({ ok: true, media: outcome.media });
}
