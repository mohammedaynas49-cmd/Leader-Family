import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/api-auth";
import { getSheetsCapabilities } from "@/lib/google-sheets";
import { appendAudit, mutateDb } from "@/lib/storage";
import { sheetsConfigSchema } from "@/lib/validation";

export async function PUT(req: Request) {
  const { session, error } = await requireAdminSession();
  if (error) return error;

  try {
    const parsed = sheetsConfigSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Configuration invalide." },
        { status: 400 }
      );
    }

    const updated = await mutateDb((db) => {
      db.sheets = {
        ...db.sheets,
        ...parsed.data,
      };
      appendAudit(db, {
        userId: session.uid,
        userName: session.name,
        userRole: session.role,
        action: "update",
        section: "Google Sheets",
        summary: `Paramètres Google Sheets mis à jour (onglet « ${parsed.data.tabName} »)`,
      });
      return db.sheets;
    });

    return NextResponse.json({
      ok: true,
      sheets: updated,
      sheetsCaps: getSheetsCapabilities(updated),
    });
  } catch {
    return NextResponse.json({ error: "Enregistrement impossible." }, { status: 400 });
  }
}
