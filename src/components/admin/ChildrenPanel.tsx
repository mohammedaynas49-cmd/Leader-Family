"use client";
import { adminFetch } from "./admin-fetch";

import { useState } from "react";
import { Pencil, Plus, ShieldCheck, Trash2, X } from "lucide-react";
import type { ChildStatus, SponsoredChild } from "@/lib/types";
import { formatMad } from "@/lib/i18n";
import { BilingualField, ConfirmModal } from "./AdminPrimitives";

function emptyChild(): SponsoredChild {
  return {
    id: "",
    pseudonym: { fr: "", ar: "" },
    age: 8,
    grade: { fr: "CE2", ar: "الثالث ابتدائي" },
    city: { fr: "Casablanca", ar: "الدار البيضاء" },
    monthlyMad: 350,
    status: "disponible",
    note: { fr: "", ar: "" },
    quranCircle: false,
    updatedAt: "",
  };
}

export function ChildrenPanel({
  childrenList,
  onChange,
  onNotify,
}: {
  childrenList: SponsoredChild[];
  onChange: (next: SponsoredChild[]) => void;
  onNotify: (type: "ok" | "error", message: string) => void;
}) {
  const [editing, setEditing] = useState<SponsoredChild | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const isEdit = Boolean(editing.id);
    const res = await adminFetch("/api/admin/children", {
      method: isEdit ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing),
    });
    const json = (await res.json()) as { children?: SponsoredChild[]; error?: string };
    if (res.ok && json.children) {
      onChange(json.children);
      setEditing(null);
      onNotify("ok", isEdit ? "Profil mis à jour." : "Profil ajouté.");
    } else onNotify("error", json.error || "Erreur.");
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    const res = await adminFetch(`/api/admin/children?id=${encodeURIComponent(deleteId)}`, {
      method: "DELETE",
    });
    const json = (await res.json()) as { children?: SponsoredChild[] };
    if (res.ok && json.children) {
      onChange(json.children);
      onNotify("ok", "Profil retiré.");
    }
    setDeleteId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-medium text-ink">
            Parrainage — Enfants suivis
          </h2>
          <p className="mt-1 text-sm text-muted">
            Prénoms fictifs uniquement : conformément à la charte Dar Al Karama, aucune photo ni adresse d’enfant n’est collectée ici.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setEditing(emptyChild())}
          className="inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-primary-fg hover:bg-primary-hover"
        >
          <Plus className="h-4 w-4" />
          Ajouter un profil
        </button>
      </div>

      <div className="flex items-center gap-2.5 rounded-2xl border border-forest/20 bg-forest/6 px-4 py-3 text-xs font-medium text-forest">
        <ShieldCheck className="h-4 w-4 shrink-0" />
        <span>Règle de dignité active : utilisez toujours un prénom d’emprunt et ne mentionnez aucune adresse précise.</span>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="card-warm space-y-4 border-gold/60 p-6">
          <div className="flex items-center justify-between border-b border-line pb-3">
            <h3 className="font-display text-xl font-medium">{editing.id ? "Modifier le profil" : "Nouveau profil (pseudonyme)"}</h3>
            <button type="button" onClick={() => setEditing(null)} className="rounded-full p-1 text-muted hover:bg-bg"><X className="h-4 w-4" /></button>
          </div>
          <BilingualField label="Prénom fictif" required value={editing.pseudonym} onChange={(v) => setEditing({ ...editing, pseudonym: v })} />
          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted">Âge</label>
              <input type="number" min={1} max={22} required value={editing.age} onChange={(e) => setEditing({ ...editing, age: parseInt(e.target.value || "8", 10) })} className="mt-1.5 w-full rounded-xl border border-line bg-bg/50 px-3.5 py-2 text-sm focus:border-gold focus:outline-none" />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted">Besoin / mois (MAD)</label>
              <input type="number" min={50} required value={editing.monthlyMad} onChange={(e) => setEditing({ ...editing, monthlyMad: parseInt(e.target.value || "350", 10) })} className="mt-1.5 w-full rounded-xl border border-line bg-bg/50 px-3.5 py-2 text-sm focus:border-gold focus:outline-none" />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted">Statut</label>
              <select value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value as ChildStatus })} className="mt-1.5 w-full rounded-xl border border-line bg-bg/50 px-3.5 py-2 text-sm focus:border-gold focus:outline-none">
                <option value="disponible">Disponible</option>
                <option value="en_cours">Demande en cours</option>
                <option value="parraine">Parrainé</option>
              </select>
            </div>
            <label className="mt-6 flex items-center gap-2 text-sm font-medium text-ink">
              <input type="checkbox" checked={editing.quranCircle} onChange={(e) => setEditing({ ...editing, quranCircle: e.target.checked })} className="h-4 w-4 accent-forest" />
              Cercle de Coran
            </label>
          </div>
          <BilingualField label="Classe / niveau" value={editing.grade} onChange={(v) => setEditing({ ...editing, grade: v })} />
          <BilingualField label="Ville / région" value={editing.city} onChange={(v) => setEditing({ ...editing, city: v })} />
          <BilingualField label="Note de suivi sobre" multiline rows={2} value={editing.note} onChange={(v) => setEditing({ ...editing, note: v })} />
          <div className="flex justify-end gap-2 border-t border-line pt-4">
            <button type="button" onClick={() => setEditing(null)} className="rounded-full border border-line px-4 py-2 text-xs font-semibold">Annuler</button>
            <button type="submit" className="rounded-full bg-forest px-5 py-2 text-xs font-semibold text-forest-fg">Enregistrer</button>
          </div>
        </form>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {childrenList.map((c) => (
          <div key={c.id} className="card-warm flex flex-col justify-between p-5">
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-display text-xl font-semibold text-ink">{c.pseudonym.fr}</h3>
                  <p className="text-xs text-muted">{c.age} ans · {c.grade.fr} · {c.city.fr}</p>
                </div>
                <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${c.status === "disponible" ? "bg-forest/10 text-forest" : c.status === "en_cours" ? "bg-gold-soft text-ink" : "bg-bg text-muted"}`}>
                  {c.status === "disponible" ? "Disponible" : c.status === "en_cours" ? "En cours" : "Parrainé"}
                </span>
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-muted">{c.note.fr}</p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-line/70 pt-3">
              <span className="font-display text-lg font-semibold text-ink">{formatMad(c.monthlyMad, "fr")}/mois</span>
              <div className="flex gap-1.5">
                <button type="button" onClick={() => setEditing(c)} className="rounded-full border border-line p-1.5 hover:border-gold"><Pencil className="h-3.5 w-3.5" /></button>
                <button type="button" onClick={() => setDeleteId(c.id)} className="rounded-full border border-line p-1.5 text-muted hover:text-primary"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <ConfirmModal
        open={Boolean(deleteId)}
        title="Retirer ce profil ?"
        description="Ce profil fictif sera supprimé de la page Parrainage."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
