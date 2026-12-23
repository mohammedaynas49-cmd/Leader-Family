import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { requireEditorSession } from "@/lib/api-auth";
import { sanitizeImageSrc } from "@/lib/i18n";
import { appendAudit, mutateDb } from "@/lib/storage";
import { partnerSchema, teamMemberSchema, testimonialSchema } from "@/lib/validation";

type Kind = "team" | "testimonials" | "partners";

function parseKind(url: string): Kind | null {
  const kind = new URL(url).searchParams.get("kind");
  if (kind === "team" || kind === "testimonials" || kind === "partners") return kind;
  return null;
}

export async function POST(req: Request) {
  const { session, error } = await requireEditorSession();
  if (error) return error;

  const kind = parseKind(req.url);
  if (!kind) return NextResponse.json({ error: "Type invalide." }, { status: 400 });

  try {
    const raw = await req.json();
    if (kind === "team") {
      const parsed = teamMemberSchema.safeParse(raw);
      if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
      const items = await mutateDb((db) => {
        const nextOrder = db.team.reduce((m, i) => Math.max(m, i.order), 0) + 1;
        db.team.push({
          id: `team-${crypto.randomUUID().slice(0, 8)}`,
          name: parsed.data.name,
          role: parsed.data.role,
          bio: parsed.data.bio,
          order: parsed.data.order ?? nextOrder,
        });
        appendAudit(db, {
          userId: session.uid,
          userName: session.name,
          userRole: session.role,
          action: "create",
          section: "Équipe",
          summary: `Membre ajouté : ${parsed.data.name.fr}`,
        });
        return [...db.team].sort((a, b) => a.order - b.order);
      });
      return NextResponse.json({ ok: true, items }, { status: 201 });
    }

    if (kind === "testimonials") {
      const parsed = testimonialSchema.safeParse(raw);
      if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
      const items = await mutateDb((db) => {
        if (parsed.data.featured) {
          for (const t of db.testimonials) t.featured = false;
        }
        const nextOrder = db.testimonials.reduce((m, i) => Math.max(m, i.order), 0) + 1;
        db.testimonials.push({
          id: `test-${crypto.randomUUID().slice(0, 8)}`,
          quote: parsed.data.quote,
          author: parsed.data.author,
          role: parsed.data.role,
          image: sanitizeImageSrc(parsed.data.image),
          featured: parsed.data.featured,
          order: parsed.data.order ?? nextOrder,
        });
        appendAudit(db, {
          userId: session.uid,
          userName: session.name,
          userRole: session.role,
          action: "create",
          section: "Témoignages",
          summary: `Témoignage ajouté : ${parsed.data.author}`,
        });
        return [...db.testimonials].sort((a, b) => a.order - b.order);
      });
      return NextResponse.json({ ok: true, items }, { status: 201 });
    }

    const parsed = partnerSchema.safeParse(raw);
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
    const items = await mutateDb((db) => {
      const nextOrder = db.partners.reduce((m, i) => Math.max(m, i.order), 0) + 1;
      db.partners.push({
        id: `part-${crypto.randomUUID().slice(0, 8)}`,
        name: parsed.data.name,
        type: parsed.data.type,
        url: parsed.data.url || undefined,
        order: parsed.data.order ?? nextOrder,
      });
      appendAudit(db, {
        userId: session.uid,
        userName: session.name,
        userRole: session.role,
        action: "create",
        section: "Partenaires",
        summary: `Partenaire ajouté : ${parsed.data.name.fr}`,
      });
      return [...db.partners].sort((a, b) => a.order - b.order);
    });
    return NextResponse.json({ ok: true, items }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Création impossible." }, { status: 400 });
  }
}

export async function PUT(req: Request) {
  const { session, error } = await requireEditorSession();
  if (error) return error;

  const kind = parseKind(req.url);
  if (!kind) return NextResponse.json({ error: "Type invalide." }, { status: 400 });

  try {
    const raw = await req.json();
    if (kind === "team") {
      const parsed = teamMemberSchema.safeParse(raw);
      if (!parsed.success || !parsed.data.id) return NextResponse.json({ error: "Données invalides." }, { status: 400 });
      const items = await mutateDb((db) => {
        const idx = db.team.findIndex((i) => i.id === parsed.data.id);
        if (idx < 0) return null;
        db.team[idx] = {
          ...db.team[idx],
          name: parsed.data.name,
          role: parsed.data.role,
          bio: parsed.data.bio,
          order: parsed.data.order ?? db.team[idx].order,
        };
        appendAudit(db, {
          userId: session.uid,
          userName: session.name,
          userRole: session.role,
          action: "update",
          section: "Équipe",
          summary: `Membre modifié : ${parsed.data.name.fr}`,
        });
        return [...db.team].sort((a, b) => a.order - b.order);
      });
      if (!items) return NextResponse.json({ error: "Introuvable." }, { status: 404 });
      return NextResponse.json({ ok: true, items });
    }

    if (kind === "testimonials") {
      const parsed = testimonialSchema.safeParse(raw);
      if (!parsed.success || !parsed.data.id) return NextResponse.json({ error: "Données invalides." }, { status: 400 });
      const items = await mutateDb((db) => {
        const idx = db.testimonials.findIndex((i) => i.id === parsed.data.id);
        if (idx < 0) return null;
        if (parsed.data.featured) {
          for (const t of db.testimonials) if (t.id !== parsed.data.id) t.featured = false;
        }
        db.testimonials[idx] = {
          ...db.testimonials[idx],
          quote: parsed.data.quote,
          author: parsed.data.author,
          role: parsed.data.role,
          image: sanitizeImageSrc(parsed.data.image),
          featured: parsed.data.featured,
          order: parsed.data.order ?? db.testimonials[idx].order,
        };
        appendAudit(db, {
          userId: session.uid,
          userName: session.name,
          userRole: session.role,
          action: "update",
          section: "Témoignages",
          summary: `Témoignage modifié : ${parsed.data.author}`,
        });
        return [...db.testimonials].sort((a, b) => a.order - b.order);
      });
      if (!items) return NextResponse.json({ error: "Introuvable." }, { status: 404 });
      return NextResponse.json({ ok: true, items });
    }

    const parsed = partnerSchema.safeParse(raw);
    if (!parsed.success || !parsed.data.id) return NextResponse.json({ error: "Données invalides." }, { status: 400 });
    const items = await mutateDb((db) => {
      const idx = db.partners.findIndex((i) => i.id === parsed.data.id);
      if (idx < 0) return null;
      db.partners[idx] = {
        ...db.partners[idx],
        name: parsed.data.name,
        type: parsed.data.type,
        url: parsed.data.url || undefined,
        order: parsed.data.order ?? db.partners[idx].order,
      };
      appendAudit(db, {
        userId: session.uid,
        userName: session.name,
        userRole: session.role,
        action: "update",
        section: "Partenaires",
        summary: `Partenaire modifié : ${parsed.data.name.fr}`,
      });
      return [...db.partners].sort((a, b) => a.order - b.order);
    });
    if (!items) return NextResponse.json({ error: "Introuvable." }, { status: 404 });
    return NextResponse.json({ ok: true, items });
  } catch {
    return NextResponse.json({ error: "Mise à jour impossible." }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  const { session, error } = await requireEditorSession();
  if (error) return error;

  const url = new URL(req.url);
  const kind = parseKind(req.url);
  const id = url.searchParams.get("id")?.trim();
  if (!kind || !id) return NextResponse.json({ error: "Paramètres manquants." }, { status: 400 });

  const items = await mutateDb((db) => {
    if (kind === "team") {
      const target = db.team.find((i) => i.id === id);
      db.team = db.team.filter((i) => i.id !== id);
      if (target) {
        appendAudit(db, { userId: session.uid, userName: session.name, userRole: session.role, action: "delete", section: "Équipe", summary: `Membre supprimé : ${target.name.fr}` });
      }
      return [...db.team].sort((a, b) => a.order - b.order);
    }
    if (kind === "testimonials") {
      const target = db.testimonials.find((i) => i.id === id);
      db.testimonials = db.testimonials.filter((i) => i.id !== id);
      if (target) {
        appendAudit(db, { userId: session.uid, userName: session.name, userRole: session.role, action: "delete", section: "Témoignages", summary: `Témoignage supprimé : ${target.author}` });
      }
      return [...db.testimonials].sort((a, b) => a.order - b.order);
    }
    const target = db.partners.find((i) => i.id === id);
    db.partners = db.partners.filter((i) => i.id !== id);
    if (target) {
      appendAudit(db, { userId: session.uid, userName: session.name, userRole: session.role, action: "delete", section: "Partenaires", summary: `Partenaire supprimé : ${target.name.fr}` });
    }
    return [...db.partners].sort((a, b) => a.order - b.order);
  });

  return NextResponse.json({ ok: true, items });
}
