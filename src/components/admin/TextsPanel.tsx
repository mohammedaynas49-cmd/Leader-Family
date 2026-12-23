"use client";
import { adminDownload, adminFetch } from "./admin-fetch";

import { useMemo, useState } from "react";
import { Download, Plus, Save, Search, Trash2, X } from "lucide-react";
import type { SiteTextEntry, TextGroup } from "@/lib/types";
import { ConfirmModal } from "./AdminPrimitives";

const GROUP_LABELS: Record<TextGroup, string> = {
  topbar: "En-tête & Navigation",
  hero: "Accueil — Hero",
  sections: "Accueil — Sections",
  about: "L'association",
  transparency: "Transparence",
  don: "Faire un don",
  parrainage: "Parrainage",
  benevolat: "Bénévolat",
  contact: "Contact",
  documents: "Documents & Drive",
  footer: "Pied de page",
};

export function TextsPanel({
  texts,
  onChange,
  onNotify,
}: {
  texts: SiteTextEntry[];
  onChange: (next: SiteTextEntry[]) => void;
  onNotify: (type: "ok" | "error", message: string) => void;
}) {
  const [group, setGroup] = useState<"all" | TextGroup>("all");
  const [search, setSearch] = useState("");
  const [drafts, setDrafts] = useState<Record<string, SiteTextEntry>>({});
  const [saving, setSaving] = useState(false);
  const [addingOpen, setAddingOpen] = useState(false);
  const [newKey, setNewKey] = useState({
    key: "",
    group: "sections" as TextGroup,
    label: "",
    fr: "",
    ar: "",
  });
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const dirtyCount = Object.keys(drafts).length;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return texts.filter((t) => {
      const okGroup = group === "all" || t.group === group;
      const cur = drafts[t.key] ?? t;
      const okQ =
        !q ||
        t.key.toLowerCase().includes(q) ||
        t.label.toLowerCase().includes(q) ||
        cur.fr.toLowerCase().includes(q) ||
        cur.ar.toLowerCase().includes(q);
      return okGroup && okQ;
    });
  }, [texts, drafts, group, search]);

  const updateDraft = (entry: SiteTextEntry, field: "fr" | "ar", value: string) => {
    setDrafts((prev) => ({
      ...prev,
      [entry.key]: {
        ...(prev[entry.key] ?? entry),
        [field]: value,
      },
    }));
  };

  const handleSaveBatch = async () => {
    if (dirtyCount === 0) return;
    setSaving(true);
    try {
      const entries = Object.values(drafts);
      const res = await adminFetch("/api/admin/texts", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entries }),
      });
      const json = (await res.json()) as { texts?: SiteTextEntry[]; error?: string };
      if (!res.ok) throw new Error(json.error || "Erreur d'enregistrement");
      if (json.texts) onChange(json.texts);
      setDrafts({});
      onNotify("ok", `${entries.length} texte(s) FR/AR enregistré(s) et publié(s) sur le site.`);
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Erreur de sauvegarde.");
    } finally {
      setSaving(false);
    }
  };

  const handleAddKey = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await adminFetch("/api/admin/texts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newKey),
      });
      const json = (await res.json()) as { texts?: SiteTextEntry[]; error?: string };
      if (!res.ok) throw new Error(json.error || "Ajout impossible");
      if (json.texts) onChange(json.texts);
      setNewKey({ key: "", group: "sections", label: "", fr: "", ar: "" });
      setAddingOpen(false);
      onNotify("ok", "Nouvelle clé ajoutée.");
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Erreur d'ajout.");
    }
  };

  const handleDeleteKey = async () => {
    if (!deleteTarget) return;
    try {
      const res = await adminFetch(
        `/api/admin/texts?key=${encodeURIComponent(deleteTarget)}`,
        { method: "DELETE" }
      );
      const json = (await res.json()) as { texts?: SiteTextEntry[]; error?: string };
      if (!res.ok) throw new Error(json.error || "Suppression impossible");
      if (json.texts) onChange(json.texts);
      setDrafts((prev) => {
        const copy = { ...prev };
        delete copy[deleteTarget];
        return copy;
      });
      onNotify("ok", `Clé « ${deleteTarget} » supprimée.`);
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Erreur.");
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-medium text-ink">
            Textes du site (FR / AR)
          </h2>
          <p className="mt-1 text-sm text-muted">
            {texts.length} clés bilingues synchronisables avec votre feuille Google Sheets « Textes du site ».
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() =>
              adminDownload("/api/admin/sheets/export?format=csv", "dar-al-karama-textes.csv").catch(
                () => onNotify("error", "Export CSV impossible.")
              )
            }
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink hover:border-gold"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => setAddingOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink hover:border-gold"
          >
            <Plus className="h-3.5 w-3.5" />
            Ajouter une clé
          </button>
          <button
            type="button"
            disabled={dirtyCount === 0 || saving}
            onClick={handleSaveBatch}
            className="inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2 text-xs font-semibold text-primary-fg shadow-sm transition hover:bg-primary-hover disabled:opacity-45"
          >
            <Save className="h-3.5 w-3.5" />
            {saving
              ? "Enregistrement..."
              : `Enregistrer (${dirtyCount})`}
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="card-warm flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par clé, libellé ou texte FR/AR..."
            className="w-full rounded-full border border-line bg-bg/60 py-2 ps-10 pe-4 text-sm focus:border-gold focus:outline-none"
          />
        </div>
        <select
          value={group}
          onChange={(e) => setGroup(e.target.value as "all" | TextGroup)}
          className="rounded-full border border-line bg-bg/60 px-4 py-2 text-sm text-ink focus:border-gold focus:outline-none"
        >
          <option value="all">Toutes les sections ({texts.length})</option>
          {(Object.keys(GROUP_LABELS) as TextGroup[]).map((g) => (
            <option key={g} value={g}>
              {GROUP_LABELS[g]} ({texts.filter((t) => t.group === g).length})
            </option>
          ))}
        </select>
      </div>

      {/* Add Key Form */}
      {addingOpen && (
        <form onSubmit={handleAddKey} className="card-warm space-y-4 border-gold/50 p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-xl font-medium text-ink">
              Nouvelle clé de texte
            </h3>
            <button
              type="button"
              onClick={() => setAddingOpen(false)}
              className="rounded-full p-1 text-muted hover:bg-bg"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <input
              required
              pattern="[a-zA-Z0-9_.-]+"
              placeholder="cle_unique (ex: ramadan_banner)"
              value={newKey.key}
              onChange={(e) => setNewKey({ ...newKey, key: e.target.value })}
              className="rounded-xl border border-line bg-bg/50 px-3.5 py-2 text-sm font-mono focus:border-gold focus:outline-none"
            />
            <select
              value={newKey.group}
              onChange={(e) => setNewKey({ ...newKey, group: e.target.value as TextGroup })}
              className="rounded-xl border border-line bg-bg/50 px-3.5 py-2 text-sm focus:border-gold focus:outline-none"
            >
              {(Object.keys(GROUP_LABELS) as TextGroup[]).map((g) => (
                <option key={g} value={g}>
                  {GROUP_LABELS[g]}
                </option>
              ))}
            </select>
            <input
              required
              placeholder="Libellé descriptif"
              value={newKey.label}
              onChange={(e) => setNewKey({ ...newKey, label: e.target.value })}
              className="rounded-xl border border-line bg-bg/50 px-3.5 py-2 text-sm focus:border-gold focus:outline-none"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <textarea
              rows={2}
              placeholder="Texte en français"
              value={newKey.fr}
              onChange={(e) => setNewKey({ ...newKey, fr: e.target.value })}
              className="rounded-xl border border-line bg-bg/50 px-3.5 py-2 text-sm focus:border-gold focus:outline-none"
            />
            <textarea
              rows={2}
              dir="rtl"
              placeholder="النص بالعربية"
              value={newKey.ar}
              onChange={(e) => setNewKey({ ...newKey, ar: e.target.value })}
              className="rounded-xl border border-line bg-bg/50 px-3.5 py-2 text-sm focus:border-gold focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAddingOpen(false)}
              className="rounded-full border border-line px-4 py-2 text-xs font-semibold"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="rounded-full bg-forest px-5 py-2 text-xs font-semibold text-forest-fg"
            >
              Créer la clé
            </button>
          </div>
        </form>
      )}

      {/* List */}
      <div className="space-y-3">
        {filtered.map((entry) => {
          const cur = drafts[entry.key] ?? entry;
          const isDirty = Boolean(drafts[entry.key]);
          const isLong = cur.fr.length > 90 || cur.ar.length > 90;
          return (
            <div
              key={entry.key}
              className={`card-warm p-4 transition ${isDirty ? "border-gold ring-1 ring-gold/30" : ""}`}
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-gold-soft/75 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-forest">
                    {GROUP_LABELS[entry.group]}
                  </span>
                  <span className="font-mono text-xs font-medium text-ink">{entry.key}</span>
                  <span className="text-xs text-muted">— {entry.label}</span>
                  {isDirty && (
                    <span className="rounded-full bg-primary/12 px-2 py-0.5 text-[10px] font-semibold text-primary">
                      Modifié
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(entry.key)}
                  className="rounded-full p-1.5 text-muted transition hover:bg-primary/10 hover:text-primary"
                  title="Supprimer cette clé"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                {isLong ? (
                  <>
                    <textarea
                      rows={3}
                      value={cur.fr}
                      onChange={(e) => updateDraft(entry, "fr", e.target.value)}
                      className="w-full rounded-xl border border-line bg-bg/50 px-3 py-2 text-sm text-ink focus:border-gold focus:bg-surface focus:outline-none"
                    />
                    <textarea
                      rows={3}
                      dir="rtl"
                      value={cur.ar}
                      onChange={(e) => updateDraft(entry, "ar", e.target.value)}
                      className="w-full rounded-xl border border-line bg-bg/50 px-3 py-2 text-sm text-ink focus:border-gold focus:bg-surface focus:outline-none"
                    />
                  </>
                ) : (
                  <>
                    <input
                      type="text"
                      value={cur.fr}
                      onChange={(e) => updateDraft(entry, "fr", e.target.value)}
                      className="w-full rounded-xl border border-line bg-bg/50 px-3 py-2 text-sm text-ink focus:border-gold focus:bg-surface focus:outline-none"
                    />
                    <input
                      type="text"
                      dir="rtl"
                      value={cur.ar}
                      onChange={(e) => updateDraft(entry, "ar", e.target.value)}
                      className="w-full rounded-xl border border-line bg-bg/50 px-3 py-2 text-sm text-ink focus:border-gold focus:bg-surface focus:outline-none"
                    />
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Supprimer cette clé de texte ?"
        description={`La clé « ${deleteTarget ?? ""} » sera retirée du site. Le texte par défaut réapparaîtra si elle est utilisée par une page.`}
        onConfirm={handleDeleteKey}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
