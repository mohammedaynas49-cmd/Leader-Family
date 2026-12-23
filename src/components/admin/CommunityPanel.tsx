"use client";
import { adminFetch } from "./admin-fetch";

import { useState } from "react";
import { Pencil, Plus, Star, Trash2, X } from "lucide-react";
import type { MediaAsset, Partner, TeamMember, Testimonial } from "@/lib/types";
import { sanitizeImageSrc } from "@/lib/i18n";
import { BilingualField, ConfirmModal, ImageFieldPicker } from "./AdminPrimitives";

export function CommunityPanel({
  team,
  testimonials,
  partners,
  media,
  onTeamChange,
  onTestimonialsChange,
  onPartnersChange,
  onMediaChange,
  onNotify,
}: {
  team: TeamMember[];
  testimonials: Testimonial[];
  partners: Partner[];
  media: MediaAsset[];
  onTeamChange: (v: TeamMember[]) => void;
  onTestimonialsChange: (v: Testimonial[]) => void;
  onPartnersChange: (v: Partner[]) => void;
  onMediaChange: (v: MediaAsset[]) => void;
  onNotify: (type: "ok" | "error", message: string) => void;
}) {
  const [tab, setTab] = useState<"team" | "testimonials" | "partners">("team");
  const [editTeam, setEditTeam] = useState<TeamMember | null>(null);
  const [editTest, setEditTest] = useState<Testimonial | null>(null);
  const [editPartner, setEditPartner] = useState<Partner | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ kind: "team" | "testimonials" | "partners"; id: string; label: string } | null>(null);

  const saveTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTeam) return;
    const res = await adminFetch("/api/admin/community?kind=team", {
      method: editTeam.id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editTeam),
    });
    const json = (await res.json()) as { items?: TeamMember[]; error?: string };
    if (res.ok && json.items) {
      onTeamChange(json.items);
      setEditTeam(null);
      onNotify("ok", "Équipe mise à jour.");
    } else onNotify("error", json.error || "Erreur.");
  };

  const saveTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTest) return;
    const res = await adminFetch("/api/admin/community?kind=testimonials", {
      method: editTest.id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editTest),
    });
    const json = (await res.json()) as { items?: Testimonial[]; error?: string };
    if (res.ok && json.items) {
      onTestimonialsChange(json.items);
      setEditTest(null);
      onNotify("ok", "Témoignage enregistré.");
    } else onNotify("error", json.error || "Erreur.");
  };

  const savePartner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editPartner) return;
    const res = await adminFetch("/api/admin/community?kind=partners", {
      method: editPartner.id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editPartner),
    });
    const json = (await res.json()) as { items?: Partner[]; error?: string };
    if (res.ok && json.items) {
      onPartnersChange(json.items);
      setEditPartner(null);
      onNotify("ok", "Partenaire enregistré.");
    } else onNotify("error", json.error || "Erreur.");
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const res = await adminFetch(
      `/api/admin/community?kind=${deleteTarget.kind}&id=${encodeURIComponent(deleteTarget.id)}`,
      { method: "DELETE" }
    );
    const json = (await res.json()) as { items?: unknown[] };
    if (res.ok && json.items) {
      if (deleteTarget.kind === "team") onTeamChange(json.items as TeamMember[]);
      if (deleteTarget.kind === "testimonials") onTestimonialsChange(json.items as Testimonial[]);
      if (deleteTarget.kind === "partners") onPartnersChange(json.items as Partner[]);
      onNotify("ok", "Élément supprimé.");
    }
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-medium text-ink">
            Équipe, témoignages & partenaires
          </h2>
          <p className="mt-1 text-sm text-muted">
            Gérez les personnes qui font vivre Dar Al Karama, les paroles publiées et les partenaires.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (tab === "team") setEditTeam({ id: "", name: { fr: "", ar: "" }, role: { fr: "", ar: "" }, bio: { fr: "", ar: "" }, order: team.length + 1 });
            if (tab === "testimonials") setEditTest({ id: "", quote: { fr: "", ar: "" }, author: "", role: { fr: "", ar: "" }, image: "/photos/temoin-salma.jpg", featured: false, order: testimonials.length + 1 });
            if (tab === "partners") setEditPartner({ id: "", name: { fr: "", ar: "" }, type: { fr: "", ar: "" }, url: "", order: partners.length + 1 });
          }}
          className="inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-primary-fg hover:bg-primary-hover"
        >
          <Plus className="h-4 w-4" />
          {tab === "team" ? "Ajouter un membre" : tab === "testimonials" ? "Ajouter un témoignage" : "Ajouter un partenaire"}
        </button>
      </div>

      {/* Sub-tabs */}
      <div className="inline-flex rounded-full border border-line bg-surface p-1">
        {([
          ["team", `Équipe (${team.length})`],
          ["testimonials", `Témoignages (${testimonials.length})`],
          ["partners", `Partenaires (${partners.length})`],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
              tab === key ? "bg-forest text-forest-fg" : "text-muted hover:text-ink"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* TEAM TAB */}
      {tab === "team" && (
        <div className="space-y-4">
          {editTeam && (
            <form onSubmit={saveTeam} className="card-warm space-y-4 border-gold/60 p-6">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-medium">{editTeam.id ? "Modifier le membre" : "Nouveau membre"}</h3>
                <button type="button" onClick={() => setEditTeam(null)} className="rounded-full p-1 text-muted hover:bg-bg"><X className="h-4 w-4" /></button>
              </div>
              <BilingualField label="Prénom / Nom" required value={editTeam.name} onChange={(v) => setEditTeam({ ...editTeam, name: v })} />
              <BilingualField label="Rôle" value={editTeam.role} onChange={(v) => setEditTeam({ ...editTeam, role: v })} />
              <BilingualField label="Présentation courte" multiline rows={2} value={editTeam.bio} onChange={(v) => setEditTeam({ ...editTeam, bio: v })} />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setEditTeam(null)} className="rounded-full border border-line px-4 py-2 text-xs font-semibold">Annuler</button>
                <button type="submit" className="rounded-full bg-forest px-5 py-2 text-xs font-semibold text-forest-fg">Enregistrer</button>
              </div>
            </form>
          )}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {team.map((m) => (
              <div key={m.id} className="card-warm flex flex-col justify-between p-5">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">{m.role.fr}</span>
                  <h3 className="mt-1 font-display text-2xl font-medium text-ink">{m.name.fr} <span className="text-base text-muted">· {m.name.ar}</span></h3>
                  <p className="mt-2 text-xs leading-relaxed text-muted">{m.bio.fr}</p>
                </div>
                <div className="mt-4 flex justify-end gap-1.5 border-t border-line/70 pt-3">
                  <button type="button" onClick={() => setEditTeam(m)} className="rounded-full border border-line p-1.5 hover:border-gold"><Pencil className="h-3.5 w-3.5" /></button>
                  <button type="button" onClick={() => setDeleteTarget({ kind: "team", id: m.id, label: m.name.fr })} className="rounded-full border border-line p-1.5 text-muted hover:text-primary"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TESTIMONIALS TAB */}
      {tab === "testimonials" && (
        <div className="space-y-4">
          {editTest && (
            <form onSubmit={saveTest} className="card-warm space-y-4 border-gold/60 p-6">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-medium">{editTest.id ? "Modifier le témoignage" : "Nouveau témoignage"}</h3>
                <button type="button" onClick={() => setEditTest(null)} className="rounded-full p-1 text-muted hover:bg-bg"><X className="h-4 w-4" /></button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted">Auteur (ex. Salma B.)</label>
                  <input required value={editTest.author} onChange={(e) => setEditTest({ ...editTest, author: e.target.value })} className="mt-1.5 w-full rounded-xl border border-line bg-bg/50 px-3.5 py-2 text-sm focus:border-gold focus:outline-none" />
                </div>
                <label className="mt-6 flex items-center gap-2 text-sm font-medium text-ink">
                  <input type="checkbox" checked={editTest.featured} onChange={(e) => setEditTest({ ...editTest, featured: e.target.checked })} className="h-4 w-4 accent-gold" />
                  Témoignage principal (mis en avant)
                </label>
              </div>
              <BilingualField label="Sous-titre / Ville / Rôle" value={editTest.role} onChange={(v) => setEditTest({ ...editTest, role: v })} />
              <BilingualField label="Citation" required multiline rows={3} value={editTest.quote} onChange={(v) => setEditTest({ ...editTest, quote: v })} />
              <ImageFieldPicker label="Portrait" value={editTest.image} onChange={(url) => setEditTest({ ...editTest, image: url })} media={media} onMediaAdded={onMediaChange} />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setEditTest(null)} className="rounded-full border border-line px-4 py-2 text-xs font-semibold">Annuler</button>
                <button type="submit" className="rounded-full bg-forest px-5 py-2 text-xs font-semibold text-forest-fg">Enregistrer</button>
              </div>
            </form>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            {testimonials.map((t) => (
              <div key={t.id} className="card-warm flex gap-4 p-5">
                <img src={sanitizeImageSrc(t.image)} alt={t.author} className="h-14 w-14 shrink-0 rounded-full object-cover border border-line" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-ink text-sm">{t.author}</span>
                    {t.featured && <Star className="h-3.5 w-3.5 fill-gold text-gold" />}
                  </div>
                  <div className="text-[11px] text-muted">{t.role.fr}</div>
                  <p className="mt-2 text-xs leading-relaxed text-ink/85">« {t.quote.fr} »</p>
                  <div className="mt-3 flex justify-end gap-1.5">
                    <button type="button" onClick={() => setEditTest(t)} className="rounded-full border border-line p-1.5 hover:border-gold"><Pencil className="h-3.5 w-3.5" /></button>
                    <button type="button" onClick={() => setDeleteTarget({ kind: "testimonials", id: t.id, label: t.author })} className="rounded-full border border-line p-1.5 text-muted hover:text-primary"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PARTNERS TAB */}
      {tab === "partners" && (
        <div className="space-y-4">
          {editPartner && (
            <form onSubmit={savePartner} className="card-warm space-y-4 border-gold/60 p-6">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-medium">{editPartner.id ? "Modifier le partenaire" : "Nouveau partenaire"}</h3>
                <button type="button" onClick={() => setEditPartner(null)} className="rounded-full p-1 text-muted hover:bg-bg"><X className="h-4 w-4" /></button>
              </div>
              <BilingualField label="Nom du partenaire" required value={editPartner.name} onChange={(v) => setEditPartner({ ...editPartner, name: v })} />
              <BilingualField label="Secteur / type" value={editPartner.type} onChange={(v) => setEditPartner({ ...editPartner, type: v })} />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setEditPartner(null)} className="rounded-full border border-line px-4 py-2 text-xs font-semibold">Annuler</button>
                <button type="submit" className="rounded-full bg-forest px-5 py-2 text-xs font-semibold text-forest-fg">Enregistrer</button>
              </div>
            </form>
          )}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {partners.map((p) => (
              <div key={p.id} className="card-warm flex items-center justify-between p-4">
                <div>
                  <div className="font-display text-lg font-medium text-ink">{p.name.fr}</div>
                  <div className="text-xs text-muted">{p.type.fr}</div>
                </div>
                <div className="flex gap-1.5">
                  <button type="button" onClick={() => setEditPartner(p)} className="rounded-full border border-line p-1.5 hover:border-gold"><Pencil className="h-3.5 w-3.5" /></button>
                  <button type="button" onClick={() => setDeleteTarget({ kind: "partners", id: p.id, label: p.name.fr })} className="rounded-full border border-line p-1.5 text-muted hover:text-primary"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={`Supprimer « ${deleteTarget?.label ?? ""} » ?`}
        description="Cette suppression sera immédiatement visible sur le site."
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
