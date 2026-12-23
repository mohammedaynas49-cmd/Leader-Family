import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/api-auth";
import { buildSeedDatabase } from "@/lib/seed";
import { appendAudit, mutateDb } from "@/lib/storage";
import type { SiteDatabase } from "@/lib/types";

export async function POST(req: Request) {
  const { session, error } = await requireAdminSession();
  if (error) return error;

  try {
    const body = (await req.json()) as { action?: string; payload?: Partial<SiteDatabase> };
    if (body.action === "reset") {
      await mutateDb((db) => {
        const fresh = buildSeedDatabase();
        const preservedUsers = db.users;
        Object.assign(db, fresh, { users: preservedUsers });
        appendAudit(db, {
          userId: session.uid,
          userName: session.name,
          userRole: session.role,
          action: "import",
          section: "Sauvegarde",
          summary: "Contenus réinitialisés aux valeurs d'origine (comptes conservés).",
        });
      });
      return NextResponse.json({ ok: true });
    }

    if (body.action === "import" && body.payload && Array.isArray(body.payload.texts)) {
      const p = body.payload;
      await mutateDb((db) => {
        if (Array.isArray(p.texts)) db.texts = p.texts;
        if (Array.isArray(p.metrics)) db.metrics = p.metrics;
        if (Array.isArray(p.pillars)) db.pillars = p.pillars;
        if (Array.isArray(p.actions)) db.actions = p.actions;
        if (Array.isArray(p.news)) db.news = p.news;
        if (Array.isArray(p.team)) db.team = p.team;
        if (Array.isArray(p.testimonials)) db.testimonials = p.testimonials;
        if (Array.isArray(p.partners)) db.partners = p.partners;
        if (Array.isArray(p.children)) db.children = p.children;
        if (Array.isArray(p.transparency)) db.transparency = p.transparency;
        if (Array.isArray(p.milestones)) db.milestones = p.milestones;
        if (Array.isArray(p.cities)) db.cities = p.cities;
        if (Array.isArray(p.donationTiers)) db.donationTiers = p.donationTiers;
        if (Array.isArray(p.submissions)) db.submissions = p.submissions;
        if (Array.isArray(p.media)) db.media = p.media;
        if (p.sheets && typeof p.sheets === "object") {
          db.sheets = { ...db.sheets, ...p.sheets };
        }
        appendAudit(db, {
          userId: session.uid,
          userName: session.name,
          userRole: session.role,
          action: "import",
          section: "Sauvegarde",
          summary: "Sauvegarde JSON importée avec succès.",
        });
      });
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "Requête de sauvegarde invalide." }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Opération impossible." }, { status: 400 });
  }
}
