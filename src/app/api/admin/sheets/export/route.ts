import { NextResponse } from "next/server";
import { requireEditorSession } from "@/lib/api-auth";
import { textsToCsv } from "@/lib/google-sheets";
import { readDb } from "@/lib/storage";

export const dynamic = "force-dynamic";

function esc(val: unknown): string {
  const str = String(val ?? "");
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

export async function GET(req: Request) {
  const { session, error } = await requireEditorSession();
  if (error) return error;

  const format = new URL(req.url).searchParams.get("format") || "csv";
  const db = await readDb();

  if (format === "submissions_csv") {
    const header = [
      "reference",
      "type",
      "statut",
      "nom",
      "email",
      "telephone",
      "ville",
      "montant_mad",
      "frequence",
      "cause",
      "enfant",
      "disponibilite",
      "pole",
      "message",
      "note_interne",
      "date",
    ].join(",");
    const rows = db.submissions.map((s) =>
      [
        s.reference,
        s.type,
        s.status,
        s.name,
        s.email,
        s.phone,
        s.city,
        s.amountMad,
        s.frequency,
        s.cause,
        s.childName,
        s.availability,
        s.pole,
        s.message,
        s.adminNote,
        s.createdAt,
      ]
        .map(esc)
        .join(",")
    );
    const body = "\uFEFF" + [header, ...rows].join("\r\n");
    return new NextResponse(body, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="dar-al-karama-demandes.csv"',
      },
    });
  }

  if (format === "json") {
    if (session.role !== "admin") {
      return NextResponse.json({ error: "Réservé aux administrateurs." }, { status: 403 });
    }
    const { users: _omitUsers, ...exportable } = db;
    void _omitUsers;
    return new NextResponse(JSON.stringify(exportable, null, 2), {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": 'attachment; filename="dar-al-karama-backup.json"',
      },
    });
  }

  const csv = "\uFEFF" + textsToCsv(db.texts);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="textes-du-site-dar-al-karama.csv"',
    },
  });
}
