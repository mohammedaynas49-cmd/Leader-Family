"use client";
import { adminDownload, adminFetch } from "./admin-fetch";

import { useState } from "react";
import {
  CheckCircle2,
  CloudDownload,
  CloudUpload,
  Database,
  Download,
  FileSpreadsheet,
  RotateCcw,
  Save,
  Upload,
} from "lucide-react";
import type { AuditEntry, GoogleSheetsConfig, SiteTextEntry } from "@/lib/types";
import { formatDateTime } from "@/lib/i18n";
import { ConfirmModal } from "./AdminPrimitives";

interface SheetsCaps {
  spreadsheetId: string;
  tabName: string;
  driveFolderId: string;
  csvUrl: string;
  hasServiceAccount: boolean;
  serviceAccountEmail: string;
  canPull: boolean;
  canPush: boolean;
}

export function SheetsPanel({
  sheets,
  sheetsCaps,
  storageMode,
  authSecretConfigured,
  audit,
  onSheetsChange,
  onTextsChange,
  onReloadAll,
  onNotify,
}: {
  sheets: GoogleSheetsConfig;
  sheetsCaps: SheetsCaps;
  storageMode: "vercel_kv" | "local_file" | "tmp_ephemeral";
  authSecretConfigured: boolean;
  audit: AuditEntry[];
  onSheetsChange: (next: GoogleSheetsConfig, caps: SheetsCaps) => void;
  onTextsChange: (next: SiteTextEntry[]) => void;
  onReloadAll: () => Promise<void>;
  onNotify: (type: "ok" | "error", message: string) => void;
}) {
  const [form, setForm] = useState(sheets);
  const [busy, setBusy] = useState<string | null>(null);
  const [resetOpen, setResetOpen] = useState(false);

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy("save");
    try {
      const res = await adminFetch("/api/admin/sheets", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          spreadsheetId: form.spreadsheetId,
          tabName: form.tabName,
          driveFolderId: form.driveFolderId,
          csvUrl: form.csvUrl,
          autoPullEnabled: form.autoPullEnabled,
        }),
      });
      const json = (await res.json()) as {
        sheets?: GoogleSheetsConfig;
        sheetsCaps?: SheetsCaps;
        error?: string;
      };
      if (!res.ok) throw new Error(json.error || "Erreur");
      if (json.sheets && json.sheetsCaps) {
        onSheetsChange(json.sheets, json.sheetsCaps);
        setForm(json.sheets);
      }
      onNotify("ok", "Paramètres Google Sheets enregistrés.");
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Erreur.");
    } finally {
      setBusy(null);
    }
  };

  const handleSync = async (action: "pull" | "push") => {
    setBusy(action);
    try {
      const res = await adminFetch("/api/admin/sheets/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const json = (await res.json()) as {
        texts?: SiteTextEntry[];
        sheets?: GoogleSheetsConfig;
        rowCount?: number;
        error?: string;
      };
      if (!res.ok) throw new Error(json.error || "Synchronisation impossible.");
      if (json.texts) onTextsChange(json.texts);
      if (json.sheets) {
        onSheetsChange(json.sheets, sheetsCaps);
        setForm(json.sheets);
      }
      onNotify(
        "ok",
        json.sheets?.lastSyncMessage ||
          (action === "pull" ? "Import réussi !" : "Export réussi !")
      );
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Erreur de synchro.");
    } finally {
      setBusy(null);
    }
  };

  const handleCsvImport = async (file?: File | null) => {
    if (!file) return;
    setBusy("csv");
    try {
      const csvContent = await file.text();
      const res = await adminFetch("/api/admin/sheets/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "import_csv", csvContent }),
      });
      const json = (await res.json()) as {
        texts?: SiteTextEntry[];
        sheets?: GoogleSheetsConfig;
        error?: string;
      };
      if (!res.ok) throw new Error(json.error || "Import CSV impossible.");
      if (json.texts) onTextsChange(json.texts);
      if (json.sheets) {
        onSheetsChange(json.sheets, sheetsCaps);
        setForm(json.sheets);
      }
      onNotify("ok", json.sheets?.lastSyncMessage || "CSV importé avec succès.");
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Erreur.");
    } finally {
      setBusy(null);
    }
  };

  const handleJsonImport = async (file?: File | null) => {
    if (!file) return;
    setBusy("json");
    try {
      const raw = JSON.parse(await file.text());
      const res = await adminFetch("/api/admin/backup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "import", payload: raw }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error || "Import JSON invalide.");
      await onReloadAll();
      onNotify("ok", "Sauvegarde JSON restaurée.");
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Fichier JSON invalide.");
    } finally {
      setBusy(null);
    }
  };

  const handleReset = async () => {
    setResetOpen(false);
    const res = await adminFetch("/api/admin/backup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reset" }),
    });
    if (res.ok) {
      await onReloadAll();
      onNotify("ok", "Contenus réinitialisés aux valeurs d'origine.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-3xl font-medium text-ink">
          Google Sheets, Vercel & Sauvegardes
        </h2>
        <p className="mt-1 text-sm text-muted">
          Conservez la liaison avec votre feuille « Textes du site », importez/exportez vos contenus et surveillez la persistance Vercel.
        </p>
      </div>

      {/* Environment health */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card-warm p-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted">
            <Database className="h-4 w-4 text-gold" /> Stockage actif
          </div>
          <div className="mt-2 font-display text-xl font-semibold text-ink">
            {storageMode === "vercel_kv"
              ? "Upstash Redis / Vercel KV"
              : storageMode === "local_file"
                ? "Fichier JSON local"
                : "Temporaire (/tmp Vercel)"}
          </div>
          <p className="mt-1 text-xs text-muted">
            {storageMode === "vercel_kv"
              ? "Persistance durable entre déploiements."
              : storageMode === "tmp_ephemeral"
                ? "Ajoutez KV_REST_API_URL sur Vercel pour persister durablement."
                : "Idéal en local / aperçu. Activez Upstash Redis sur Vercel."}
          </p>
        </div>

        <div className="card-warm p-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted">
            <FileSpreadsheet className="h-4 w-4 text-forest" /> API Google Sheets
          </div>
          <div className="mt-2 font-display text-xl font-semibold text-ink">
            {sheetsCaps.canPush
              ? "Lecture & Écriture"
              : sheetsCaps.canPull
                ? "Lecture (CSV publié)"
                : "Import / Export CSV manuel"}
          </div>
          <p className="mt-1 text-xs text-muted">
            {sheetsCaps.hasServiceAccount
              ? `Compte : ${sheetsCaps.serviceAccountEmail}`
              : "Ajoutez le compte de service Google dans les variables Vercel pour la synchro directe."}
          </p>
        </div>

        <div className="card-warm p-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted">
            <CheckCircle2 className="h-4 w-4 text-primary" /> Clé de session
          </div>
          <div className="mt-2 font-display text-xl font-semibold text-ink">
            {authSecretConfigured ? "AUTH_SECRET défini" : "Clé auto (dev)"}
          </div>
          <p className="mt-1 text-xs text-muted">
            {authSecretConfigured
              ? "Cookies signés HMAC-SHA256 prêts pour la prod."
              : "Pensez à définir AUTH_SECRET sur Vercel en production."}
          </p>
        </div>
      </div>

      {/* Config form */}
      <form onSubmit={handleSaveConfig} className="card-warm space-y-4 p-6">
        <h3 className="font-display text-2xl font-medium text-ink">
          Feuille Google Sheets « Textes du site »
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-muted">
              Spreadsheet ID
            </label>
            <input
              value={form.spreadsheetId}
              onChange={(e) => setForm({ ...form, spreadsheetId: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-line bg-bg/50 px-3.5 py-2 text-xs font-mono focus:border-gold focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-muted">
              Nom de l’onglet
            </label>
            <input
              value={form.tabName}
              onChange={(e) => setForm({ ...form, tabName: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-line bg-bg/50 px-3.5 py-2 text-sm focus:border-gold focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-muted">
              URL CSV publiée (optionnel, lecture seule)
            </label>
            <input
              type="url"
              value={form.csvUrl}
              onChange={(e) => setForm({ ...form, csvUrl: e.target.value })}
              placeholder="https://docs.google.com/spreadsheets/d/.../pub?output=csv"
              className="mt-1.5 w-full rounded-xl border border-line bg-bg/50 px-3.5 py-2 text-xs focus:border-gold focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-muted">
              Google Drive Folder ID
            </label>
            <input
              value={form.driveFolderId}
              onChange={(e) => setForm({ ...form, driveFolderId: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-line bg-bg/50 px-3.5 py-2 text-xs font-mono focus:border-gold focus:outline-none"
            />
          </div>
        </div>

        <div className="rounded-xl bg-bg/70 px-4 py-3 text-xs text-muted">
          Dernière synchro : <strong className="text-ink">{formatDateTime(form.lastSyncAt, "fr")}</strong>
          {form.lastSyncMessage ? ` — ${form.lastSyncMessage}` : ""}
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="submit"
            disabled={busy === "save"}
            className="inline-flex items-center gap-1.5 rounded-full bg-forest px-5 py-2.5 text-xs font-semibold text-forest-fg"
          >
            <Save className="h-3.5 w-3.5" /> Enregistrer les paramètres
          </button>
          <button
            type="button"
            disabled={busy === "pull"}
            onClick={() => handleSync("pull")}
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-4 py-2.5 text-xs font-semibold text-ink hover:border-gold"
          >
            <CloudDownload className="h-3.5 w-3.5 text-forest" />
            {busy === "pull" ? "Import..." : "Importer depuis Google Sheets"}
          </button>
          <button
            type="button"
            disabled={busy === "push"}
            onClick={() => handleSync("push")}
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-4 py-2.5 text-xs font-semibold text-ink hover:border-gold"
          >
            <CloudUpload className="h-3.5 w-3.5 text-primary" />
            {busy === "push" ? "Export..." : "Envoyer vers Google Sheets"}
          </button>
        </div>
      </form>

      {/* CSV & JSON backups */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="card-warm space-y-3 p-6">
          <h3 className="font-display text-xl font-medium text-ink">
            CSV « Textes du site » (FR / AR)
          </h3>
          <p className="text-xs text-muted">
            Compatible directement avec votre feuille Google Sheets (colonnes <code>key, fr, ar, group, label</code>).
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                adminDownload("/api/admin/sheets/export?format=csv", "dar-al-karama-textes.csv").catch(
                  () => onNotify("error", "Export CSV impossible.")
                )
              }
              className="inline-flex items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-xs font-semibold text-forest-fg"
            >
              <Download className="h-3.5 w-3.5" /> Télécharger CSV
            </button>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-line bg-bg px-4 py-2 text-xs font-semibold text-ink hover:border-gold">
              <Upload className="h-3.5 w-3.5" /> Importer CSV
              <input type="file" accept=".csv,text/csv" className="hidden" onChange={(e) => handleCsvImport(e.target.files?.[0])} />
            </label>
          </div>
        </div>

        <div className="card-warm space-y-3 p-6">
          <h3 className="font-display text-xl font-medium text-ink">
            Sauvegarde complète (JSON)
          </h3>
          <p className="text-xs text-muted">
            Exportez ou restaurez l’ensemble du contenu du site (hors mots de passe utilisateurs).
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                adminDownload("/api/admin/sheets/export?format=json", "dar-al-karama-backup.json").catch(
                  () => onNotify("error", "Export JSON impossible.")
                )
              }
              className="inline-flex items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-xs font-semibold text-forest-fg"
            >
              <Download className="h-3.5 w-3.5" /> Export JSON
            </button>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-line bg-bg px-4 py-2 text-xs font-semibold text-ink hover:border-gold">
              <Upload className="h-3.5 w-3.5" /> Restaurer JSON
              <input type="file" accept="application/json,.json" className="hidden" onChange={(e) => handleJsonImport(e.target.files?.[0])} />
            </label>
            <button
              type="button"
              onClick={() => setResetOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 px-4 py-2 text-xs font-semibold text-primary hover:bg-primary/8"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Réinitialiser
            </button>
          </div>
        </div>
      </div>

      {/* Vercel env setup guide */}
      <div className="card-warm p-6">
        <h3 className="font-display text-xl font-medium text-ink">
          Variables d’environnement Vercel recommandées
        </h3>
        <pre className="mt-3 overflow-x-auto rounded-2xl bg-forest p-4 text-xs leading-relaxed text-forest-fg">
{`AUTH_SECRET="chaine-aleatoire-32-caracteres-min"
ADMIN_SEED_EMAIL="votre-email@daralkarama.org"
ADMIN_SEED_PASSWORD="mot-de-passe-solide"

# Persistance durable sur Vercel (Marketplace → Upstash Redis)
KV_REST_API_URL="https://..."
KV_REST_API_TOKEN="..."

# Synchro directe Google Sheets (lecture + écriture)
GOOGLE_SHEETS_SPREADSHEET_ID="${sheetsCaps.spreadsheetId || "1H7kA7MpMIcqfiAFZiiuaGCYxMSTv3afbqwl6joOPKss"}"
GOOGLE_SHEETS_TAB_NAME="Textes du site"
GOOGLE_SERVICE_ACCOUNT_EMAIL="bot@projet.iam.gserviceaccount.com"
GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\\n...\\n-----END PRIVATE KEY-----\\n"`}
        </pre>
      </div>

      {/* Audit log */}
      <div className="card-warm p-6">
        <h3 className="font-display text-xl font-medium text-ink">
          Journal d’activité récent
        </h3>
        <div className="mt-4 divide-y divide-line/70">
          {audit.slice(0, 20).map((entry) => (
            <div key={entry.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs">
              <div>
                <span className="font-semibold text-ink">{entry.userName}</span>{" "}
                <span className="rounded-full bg-gold-soft/60 px-2 py-0.5 text-[10px] font-semibold text-forest">
                  {entry.section}
                </span>{" "}
                <span className="text-muted">{entry.summary}</span>
              </div>
              <span className="text-[11px] text-muted">{formatDateTime(entry.createdAt, "fr")}</span>
            </div>
          ))}
        </div>
      </div>

      <ConfirmModal
        open={resetOpen}
        title="Réinitialiser les contenus ?"
        description="Tous les textes, actions, actualités et listes reviendront à l'état d'origine. Les comptes administrateurs seront conservés."
        confirmLabel="Réinitialiser"
        onConfirm={handleReset}
        onCancel={() => setResetOpen(false)}
      />
    </div>
  );
}
