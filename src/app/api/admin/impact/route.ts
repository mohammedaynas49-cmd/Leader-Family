import { NextResponse } from "next/server";
import { z } from "zod";
import { requireEditorSession } from "@/lib/api-auth";
import { appendAudit, mutateDb } from "@/lib/storage";
import {
  citySchema,
  donationTierSchema,
  metricSchema,
  milestoneSchema,
  pillarSchema,
  transparencySliceSchema,
} from "@/lib/validation";

const impactPayloadSchema = z.object({
  metrics: z.array(metricSchema).max(12).optional(),
  pillars: z.array(pillarSchema).max(12).optional(),
  transparency: z.array(transparencySliceSchema).max(10).optional(),
  milestones: z.array(milestoneSchema).max(30).optional(),
  cities: z.array(citySchema).max(30).optional(),
  donationTiers: z.array(donationTierSchema).max(12).optional(),
});

export async function PUT(req: Request) {
  const { session, error } = await requireEditorSession();
  if (error) return error;

  try {
    const parsed = impactPayloadSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Données invalides." },
        { status: 400 }
      );
    }

    const input = parsed.data;
    if (input.transparency) {
      const total = input.transparency.reduce((acc, s) => acc + s.percentage, 0);
      if (Math.round(total) !== 100) {
        return NextResponse.json(
          { error: `La répartition financière doit totaliser 100 % (actuellement ${Math.round(total)} %).` },
          { status: 400 }
        );
      }
    }

    const updated = await mutateDb((db) => {
      const sections: string[] = [];
      if (input.metrics) {
        db.metrics = input.metrics.map((m, i) => ({ ...m, order: i + 1 }));
        sections.push("chiffres");
      }
      if (input.pillars) {
        db.pillars = input.pillars.map((p, i) => ({ ...p, order: i + 1 }));
        sections.push("piliers");
      }
      if (input.transparency) {
        db.transparency = input.transparency.map((t, i) => ({ ...t, order: i + 1 }));
        sections.push("transparence");
      }
      if (input.milestones) {
        db.milestones = input.milestones.map((m, i) => ({ ...m, order: i + 1 }));
        sections.push("dates");
      }
      if (input.cities) {
        db.cities = input.cities.map((c, i) => ({ ...c, order: i + 1 }));
        sections.push("villes");
      }
      if (input.donationTiers) {
        db.donationTiers = input.donationTiers
          .sort((a, b) => a.amountMad - b.amountMad)
          .map((d, i) => ({ ...d, order: i + 1 }));
        sections.push("paliers de don");
      }
      appendAudit(db, {
        userId: session.uid,
        userName: session.name,
        userRole: session.role,
        action: "update",
        section: "Impact & Transparence",
        summary: `Sections enregistrées : ${sections.join(", ") || "aucune"}`,
      });
      return {
        metrics: db.metrics,
        pillars: db.pillars,
        transparency: db.transparency,
        milestones: db.milestones,
        cities: db.cities,
        donationTiers: db.donationTiers,
      };
    });

    return NextResponse.json({ ok: true, ...updated });
  } catch {
    return NextResponse.json({ error: "Enregistrement impossible." }, { status: 400 });
  }
}
