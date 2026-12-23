import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession, requireEditorSession } from "@/lib/api-auth";
import { appendAudit, mutateDb } from "@/lib/storage";

const patchSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["nouveau", "en_cours", "traite", "archive"]).optional(),
  adminNote: z.string().max(2000).optional(),
});

export async function PATCH(req: Request) {
  const { session, error } = await requireEditorSession();
  if (error) return error;

  try {
    const parsed = patchSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Données invalides." }, { status: 400 });
    }

    const submissions = await mutateDb((db) => {
      const target = db.submissions.find((s) => s.id === parsed.data.id);
      if (!target) return null;
      if (parsed.data.status) target.status = parsed.data.status;
      if (typeof parsed.data.adminNote === "string") target.adminNote = parsed.data.adminNote;
      target.updatedAt = new Date().toISOString();
      appendAudit(db, {
        userId: session.uid,
        userName: session.name,
        userRole: session.role,
        action: "update",
        section: "Demandes reçues",
        summary: `Demande ${target.reference} mise à jour (${target.status})`,
      });
      return db.submissions;
    });

    if (!submissions) return NextResponse.json({ error: "Demande introuvable." }, { status: 404 });
    return NextResponse.json({ ok: true, submissions });
  } catch {
    return NextResponse.json({ error: "Mise à jour impossible." }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  const { session, error } = await requireAdminSession();
  if (error) return error;

  const id = new URL(req.url).searchParams.get("id")?.trim();
  if (!id) return NextResponse.json({ error: "ID manquant." }, { status: 400 });

  const submissions = await mutateDb((db) => {
    const target = db.submissions.find((s) => s.id === id);
    db.submissions = db.submissions.filter((s) => s.id !== id);
    if (target) {
      appendAudit(db, {
        userId: session.uid,
        userName: session.name,
        userRole: session.role,
        action: "delete",
        section: "Demandes reçues",
        summary: `Demande supprimée : ${target.reference}`,
      });
    }
    return db.submissions;
  });

  return NextResponse.json({ ok: true, submissions });
}
