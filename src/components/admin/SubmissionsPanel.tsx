"use client";
import { adminDownload, adminFetch } from "./admin-fetch";

import { useState } from "react";
import { Download, Mail, Phone, Save, Trash2 } from "lucide-react";
import type { Submission, SubmissionStatus, SubmissionType, UserRole } from "@/lib/types";
import { formatDateTime, formatMad } from "@/lib/i18n";
import { ConfirmModal } from "./AdminPrimitives";

const TYPE_LABEL: Record<SubmissionType, string> = {
  don: "Don",
  parrainage: "Parrainage",
  benevolat: "Bénévolat",
  contact: "Contact",
};

const STATUS_META: Record<SubmissionStatus, { label: string; cls: string }> = {
  nouveau: { label: "Nouveau", cls: "bg-primary/12 text-primary border-primary/20" },
  en_cours: { label: "En cours", cls: "bg-gold-soft text-ink border-gold/30" },
  traite: { label: "Traité", cls: "bg-forest/10 text-forest border-forest/20" },
  archive: { label: "Archivé", cls: "bg-bg text-muted border-line" },
};

export function SubmissionsPanel({
  submissions,
  role,
  onChange,
  onNotify,
}: {
  submissions: Submission[];
  role: UserRole;
  onChange: (next: Submission[]) => void;
  onNotify: (type: "ok" | "error", message: string) => void;
}) {
  const [typeFilter, setTypeFilter] = useState<"all" | SubmissionType>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | SubmissionStatus>("all");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filtered = submissions.filter(
    (s) =>
      (typeFilter === "all" || s.type === typeFilter) &&
      (statusFilter === "all" || s.status === statusFilter)
  );

  const updateSubmission = async (id: string, patch: { status?: SubmissionStatus; adminNote?: string }) => {
    const res = await adminFetch("/api/admin/submissions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    const json = (await res.json()) as { submissions?: Submission[]; error?: string };
    if (res.ok && json.submissions) {
      onChange(json.submissions);
      onNotify("ok", "Demande mise à jour.");
    } else onNotify("error", json.error || "Erreur.");
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    const res = await adminFetch(`/api/admin/submissions?id=${encodeURIComponent(deleteId)}`, {
      method: "DELETE",
    });
    const json = (await res.json()) as { submissions?: Submission[]; error?: string };
    if (res.ok && json.submissions) {
      onChange(json.submissions);
      onNotify("ok", "Demande supprimée.");
    } else onNotify("error", json.error || "Action réservée aux administrateurs.");
    setDeleteId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-medium text-ink">
            Demandes reçues ({submissions.length})
          </h2>
          <p className="mt-1 text-sm text-muted">
            Intentions de dons, demandes de parrainage, candidatures bénévoles et messages envoyés depuis le site.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            adminDownload(
              "/api/admin/sheets/export?format=submissions_csv",
              "dar-al-karama-demandes.csv"
            ).catch(() => onNotify("error", "Export CSV impossible."))
          }
          className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink hover:border-gold"
        >
          <Download className="h-3.5 w-3.5" />
          Exporter CSV
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {(["all", "don", "parrainage", "benevolat", "contact"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTypeFilter(t)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              typeFilter === t ? "bg-forest text-forest-fg" : "border border-line bg-surface text-ink hover:border-gold"
            }`}
          >
            {t === "all" ? "Tous" : TYPE_LABEL[t]}
          </button>
        ))}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as "all" | SubmissionStatus)}
          className="ms-auto rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-semibold"
        >
          <option value="all">Tous statuts</option>
          {(Object.keys(STATUS_META) as SubmissionStatus[]).map((st) => (
            <option key={st} value={st}>{STATUS_META[st].label}</option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="card-warm p-12 text-center text-sm text-muted">
          Aucune demande dans cette sélection.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((s) => {
            const noteVal = notes[s.id] ?? s.adminNote;
            return (
              <div key={s.id} className="card-warm space-y-4 p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-ink">{s.reference}</span>
                      <span className="rounded-full bg-gold-soft/80 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-forest">
                        {TYPE_LABEL[s.type]}
                      </span>
                      <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${STATUS_META[s.status].cls}`}>
                        {STATUS_META[s.status].label}
                      </span>
                      <span className="text-[11px] text-muted">{formatDateTime(s.createdAt, "fr")}</span>
                    </div>
                    <h3 className="mt-1.5 font-display text-xl font-medium text-ink">{s.name}</h3>
                    <div className="mt-1 flex flex-wrap gap-4 text-xs text-muted">
                      <span className="inline-flex items-center gap-1" dir="ltr"><Phone className="h-3 w-3 text-gold" />{s.phone}</span>
                      {s.email && <span className="inline-flex items-center gap-1" dir="ltr"><Mail className="h-3 w-3 text-gold" />{s.email}</span>}
                      {s.city && <span>{s.city}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={s.status}
                      onChange={(e) => updateSubmission(s.id, { status: e.target.value as SubmissionStatus })}
                      className="rounded-full border border-line bg-bg px-3 py-1.5 text-xs font-semibold"
                    >
                      {(Object.keys(STATUS_META) as SubmissionStatus[]).map((st) => (
                        <option key={st} value={st}>{STATUS_META[st].label}</option>
                      ))}
                    </select>
                    {role === "admin" && (
                      <button type="button" onClick={() => setDeleteId(s.id)} className="rounded-full border border-line p-1.5 text-muted hover:text-primary" title="Supprimer">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 text-xs">
                  {s.amountMad ? (
                    <span className="rounded-lg bg-forest/8 px-2.5 py-1 font-semibold text-forest">
                      {formatMad(s.amountMad, "fr")} ({s.frequency || "ponctuel"})
                    </span>
                  ) : null}
                  {s.cause && <span className="rounded-lg bg-bg px-2.5 py-1 text-ink">Cause : {s.cause}</span>}
                  {s.childName && <span className="rounded-lg bg-bg px-2.5 py-1 text-ink">Enfant : {s.childName}</span>}
                  {s.pole && <span className="rounded-lg bg-bg px-2.5 py-1 text-ink">Pôle : {s.pole}</span>}
                  {s.availability && <span className="rounded-lg bg-bg px-2.5 py-1 text-ink">Dispo : {s.availability}</span>}
                  {s.subject && <span className="rounded-lg bg-bg px-2.5 py-1 text-ink">Objet : {s.subject}</span>}
                </div>

                {s.message && (
                  <p className="rounded-xl bg-bg/60 p-3.5 text-sm leading-relaxed text-ink/90">
                    {s.message}
                  </p>
                )}

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <input
                    value={noteVal}
                    onChange={(e) => setNotes({ ...notes, [s.id]: e.target.value })}
                    placeholder="Note interne de suivi (visible uniquement par l’équipe)..."
                    className="flex-1 rounded-xl border border-line bg-bg/40 px-3.5 py-2 text-xs focus:border-gold focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => updateSubmission(s.id, { adminNote: noteVal })}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full bg-forest px-4 py-2 text-xs font-semibold text-forest-fg"
                  >
                    <Save className="h-3.5 w-3.5" /> Sauver la note
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteId)}
        title="Supprimer cette demande ?"
        description="Cette action est définitive."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
