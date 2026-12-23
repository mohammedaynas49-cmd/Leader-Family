import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/api-auth";
import {
  mergeSheetRowsIntoTexts,
  parseCsvRows,
  pullRowsFromGoogleSheets,
  pushTextsToGoogleSheets,
} from "@/lib/google-sheets";
import { appendAudit, mutateDb, readDb } from "@/lib/storage";

const syncSchema = z.object({
  action: z.enum(["pull", "push", "import_csv"]),
  csvContent: z.string().max(500000).optional(),
});

export async function POST(req: Request) {
  const { session, error } = await requireAdminSession();
  if (error) return error;

  try {
    const parsed = syncSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Action de synchro invalide." }, { status: 400 });
    }

    const { action, csvContent } = parsed.data;
    const db = await readDb();

    if (action === "import_csv") {
      if (!csvContent?.trim()) {
        return NextResponse.json({ error: "Fichier CSV vide." }, { status: 400 });
      }
      const rows = parseCsvRows(csvContent);
      const result = await mutateDb((state) => {
        const merged = mergeSheetRowsIntoTexts(state.texts, rows);
        state.texts = merged.merged;
        state.sheets.lastSyncAt = new Date().toISOString();
        state.sheets.lastSyncDirection = "csv_pull";
        state.sheets.lastSyncCount = merged.merged.length;
        state.sheets.lastSyncStatus = "ok";
        state.sheets.lastSyncMessage = `CSV importé : ${merged.updatedCount} modifié(s), ${merged.addedCount} ajouté(s).`;
        appendAudit(state, {
          userId: session.uid,
          userName: session.name,
          userRole: session.role,
          action: "import",
          section: "Google Sheets",
          summary: state.sheets.lastSyncMessage,
        });
        return {
          texts: state.texts,
          sheets: state.sheets,
          updatedCount: merged.updatedCount,
          addedCount: merged.addedCount,
        };
      });
      return NextResponse.json({ ok: true, ...result });
    }

    if (action === "pull") {
      const pulled = await pullRowsFromGoogleSheets(db.sheets);
      const result = await mutateDb((state) => {
        const merged = mergeSheetRowsIntoTexts(state.texts, pulled.rows);
        state.texts = merged.merged;
        state.sheets.lastSyncAt = new Date().toISOString();
        state.sheets.lastSyncDirection = "pull";
        state.sheets.lastSyncCount = merged.merged.length;
        state.sheets.lastSyncStatus = "ok";
        state.sheets.lastSyncMessage = `Import (${pulled.method.toUpperCase()}) réussi : ${merged.updatedCount} modifié(s), ${merged.addedCount} ajouté(s).`;
        appendAudit(state, {
          userId: session.uid,
          userName: session.name,
          userRole: session.role,
          action: "sync",
          section: "Google Sheets",
          summary: state.sheets.lastSyncMessage,
        });
        return {
          texts: state.texts,
          sheets: state.sheets,
          updatedCount: merged.updatedCount,
          addedCount: merged.addedCount,
        };
      });
      return NextResponse.json({ ok: true, ...result });
    }

    // Push texts to Google Sheets
    const pushed = await pushTextsToGoogleSheets(db.sheets, db.texts);
    const updatedSheets = await mutateDb((state) => {
      state.sheets.lastSyncAt = new Date().toISOString();
      state.sheets.lastSyncDirection = "push";
      state.sheets.lastSyncCount = pushed.rowCount;
      state.sheets.lastSyncStatus = "ok";
      state.sheets.lastSyncMessage = `Export Google Sheets réussi : ${pushed.rowCount} lignes écrites.`;
      appendAudit(state, {
        userId: session.uid,
        userName: session.name,
        userRole: session.role,
        action: "sync",
        section: "Google Sheets",
        summary: state.sheets.lastSyncMessage,
      });
      return state.sheets;
    });
    return NextResponse.json({ ok: true, sheets: updatedSheets, rowCount: pushed.rowCount });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erreur de synchronisation.";
    await mutateDb((state) => {
      state.sheets.lastSyncAt = new Date().toISOString();
      state.sheets.lastSyncStatus = "error";
      state.sheets.lastSyncMessage = message;
    });
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
