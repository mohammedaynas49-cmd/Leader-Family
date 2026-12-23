import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireEditorSession } from "@/lib/api-auth";
import { sanitizeImageSrc, slugify } from "@/lib/i18n";
import { appendAudit, mutateDb } from "@/lib/storage";
import { actionSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const { session, error } = await requireEditorSession();
  if (error) return error;

  try {
    const raw = await req.json();
    const parsed = actionSchema.safeParse({
      ...raw,
      slug: raw.slug?.trim() ? slugify(raw.slug) : slugify(raw.title?.fr || "action"),
    });
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Champs invalides." },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const now = new Date().toISOString();

    const actions = await mutateDb((db) => {
      let uniqueSlug = input.slug;
      let counter = 2;
      while (db.actions.some((a) => a.slug === uniqueSlug)) {
        uniqueSlug = `${input.slug}-${counter++}`;
      }
      const nextOrder = db.actions.reduce((m, a) => Math.max(m, a.order), 0) + 1;
      db.actions.push({
        id: `act-${crypto.randomUUID().slice(0, 8)}`,
        slug: uniqueSlug,
        category: input.category,
        title: input.title,
        summary: input.summary,
        intro: input.intro,
        bullets: input.bullets,
        story: input.story,
        image: sanitizeImageSrc(input.image),
        imageAlt: input.imageAlt,
        monthlyGoalMad: input.monthlyGoalMad,
        published: input.published,
        order: input.order ?? nextOrder,
        updatedAt: now,
      });
      appendAudit(db, {
        userId: session.uid,
        userName: session.name,
        userRole: session.role,
        action: "create",
        section: "Actions",
        summary: `Action ajoutée : ${input.title.fr}`,
      });
      return [...db.actions].sort((a, b) => a.order - b.order);
    });

    return NextResponse.json({ ok: true, actions }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Création impossible." }, { status: 400 });
  }
}

export async function PUT(req: Request) {
  const { session, error } = await requireEditorSession();
  if (error) return error;

  try {
    const raw = await req.json();

    // Support reorder operation
    if (Array.isArray(raw.orderedIds)) {
      const actions = await mutateDb((db) => {
        const orderMap = new Map<string, number>();
        (raw.orderedIds as string[]).forEach((id, idx) => orderMap.set(id, idx + 1));
        for (const a of db.actions) {
          if (orderMap.has(a.id)) a.order = orderMap.get(a.id)!;
        }
        appendAudit(db, {
          userId: session.uid,
          userName: session.name,
          userRole: session.role,
          action: "update",
          section: "Actions",
          summary: "Ordre des actions mis à jour",
        });
        return [...db.actions].sort((a, b) => a.order - b.order);
      });
      return NextResponse.json({ ok: true, actions });
    }

    const parsed = actionSchema.safeParse({
      ...raw,
      slug: raw.slug?.trim() ? slugify(raw.slug) : slugify(raw.title?.fr || "action"),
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
      const idx = db.actions.findIndex((a) => a.id === itemId);
      if (idx < 0) return null;
      const slugConflict = db.actions.some((a) => a.id !== itemId && a.slug === input.slug);
      const safeSlug = slugConflict ? `${input.slug}-${itemId.slice(-3)}` : input.slug;
      db.actions[idx] = {
        ...db.actions[idx],
        slug: safeSlug,
        category: input.category,
        title: input.title,
        summary: input.summary,
        intro: input.intro,
        bullets: input.bullets,
        story: input.story,
        image: sanitizeImageSrc(input.image),
        imageAlt: input.imageAlt,
        monthlyGoalMad: input.monthlyGoalMad,
        published: input.published,
        order: input.order ?? db.actions[idx].order,
        updatedAt: now,
      };
      appendAudit(db, {
        userId: session.uid,
        userName: session.name,
        userRole: session.role,
        action: "update",
        section: "Actions",
        summary: `Action modifiée : ${input.title.fr}`,
      });
      return [...db.actions].sort((a, b) => a.order - b.order);
    });

    if (!result) return NextResponse.json({ error: "Action introuvable." }, { status: 404 });
    return NextResponse.json({ ok: true, actions: result });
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

  const actions = await mutateDb((db) => {
    const target = db.actions.find((a) => a.id === id);
    db.actions = db.actions.filter((a) => a.id !== id);
    if (target) {
      appendAudit(db, {
        userId: session.uid,
        userName: session.name,
        userRole: session.role,
        action: "delete",
        section: "Actions",
        summary: `Action supprimée : ${target.title.fr}`,
      });
    }
    return [...db.actions].sort((a, b) => a.order - b.order);
  });

  return NextResponse.json({ ok: true, actions });
}
