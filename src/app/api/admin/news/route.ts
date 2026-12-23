import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireEditorSession } from "@/lib/api-auth";
import { sanitizeImageSrc, slugify } from "@/lib/i18n";
import { appendAudit, mutateDb } from "@/lib/storage";
import { newsSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const { session, error } = await requireEditorSession();
  if (error) return error;

  try {
    const raw = await req.json();
    const parsed = newsSchema.safeParse({
      ...raw,
      slug: raw.slug?.trim() ? slugify(raw.slug) : slugify(raw.title?.fr || "actualite"),
    });
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Champs invalides." },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const now = new Date().toISOString();

    const news = await mutateDb((db) => {
      let uniqueSlug = input.slug;
      let counter = 2;
      while (db.news.some((n) => n.slug === uniqueSlug)) {
        uniqueSlug = `${input.slug}-${counter++}`;
      }
      if (input.featured) {
        for (const n of db.news) n.featured = false;
      }
      db.news.unshift({
        id: `news-${crypto.randomUUID().slice(0, 8)}`,
        slug: uniqueSlug,
        category: input.category,
        date: input.date,
        title: input.title,
        excerpt: input.excerpt,
        paragraphs: input.paragraphs,
        image: sanitizeImageSrc(input.image),
        imageAlt: input.imageAlt,
        featured: input.featured,
        published: input.published,
        updatedAt: now,
      });
      appendAudit(db, {
        userId: session.uid,
        userName: session.name,
        userRole: session.role,
        action: "create",
        section: "Actualités",
        summary: `Article publié : ${input.title.fr}`,
      });
      return [...db.news].sort((a, b) => b.date.localeCompare(a.date));
    });

    return NextResponse.json({ ok: true, news }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Création impossible." }, { status: 400 });
  }
}

export async function PUT(req: Request) {
  const { session, error } = await requireEditorSession();
  if (error) return error;

  try {
    const raw = await req.json();
    const parsed = newsSchema.safeParse({
      ...raw,
      slug: raw.slug?.trim() ? slugify(raw.slug) : slugify(raw.title?.fr || "actualite"),
    });
    if (!parsed.success || !parsed.data.id) {
      return NextResponse.json(
        { error: parsed.success ? "ID manquant." : parsed.error.issues[0]?.message },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const itemId = input.id!;
    const now = new Date().toISOString();

    const result = await mutateDb((db) => {
      const idx = db.news.findIndex((n) => n.id === itemId);
      if (idx < 0) return null;
      if (input.featured) {
        for (const n of db.news) {
          if (n.id !== itemId) n.featured = false;
        }
      }
      const conflict = db.news.some((n) => n.id !== itemId && n.slug === input.slug);
      db.news[idx] = {
        ...db.news[idx],
        slug: conflict ? `${input.slug}-${itemId.slice(-3)}` : input.slug,
        category: input.category,
        date: input.date,
        title: input.title,
        excerpt: input.excerpt,
        paragraphs: input.paragraphs,
        image: sanitizeImageSrc(input.image),
        imageAlt: input.imageAlt,
        featured: input.featured,
        published: input.published,
        updatedAt: now,
      };
      appendAudit(db, {
        userId: session.uid,
        userName: session.name,
        userRole: session.role,
        action: "update",
        section: "Actualités",
        summary: `Article modifié : ${input.title.fr}`,
      });
      return [...db.news].sort((a, b) => b.date.localeCompare(a.date));
    });

    if (!result) return NextResponse.json({ error: "Article introuvable." }, { status: 404 });
    return NextResponse.json({ ok: true, news: result });
  } catch {
    return NextResponse.json({ error: "Mise à jour impossible." }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  const { session, error } = await requireEditorSession();
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id")?.trim();
  if (!id) return NextResponse.json({ error: "ID manquant." }, { status: 400 });

  const news = await mutateDb((db) => {
    const target = db.news.find((n) => n.id === id);
    db.news = db.news.filter((n) => n.id !== id);
    if (target) {
      appendAudit(db, {
        userId: session.uid,
        userName: session.name,
        userRole: session.role,
        action: "delete",
        section: "Actualités",
        summary: `Article supprimé : ${target.title.fr}`,
      });
    }
    return [...db.news].sort((a, b) => b.date.localeCompare(a.date));
  });

  return NextResponse.json({ ok: true, news });
}
