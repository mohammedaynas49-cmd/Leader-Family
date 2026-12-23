"use client";
import { adminFetch } from "./admin-fetch";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import type { ActionItem, BilingualText, MediaAsset } from "@/lib/types";
import { formatMad, sanitizeImageSrc } from "@/lib/i18n";
import { BilingualField, ConfirmModal, ImageFieldPicker } from "./AdminPrimitives";

function emptyAction(): ActionItem {
  return {
    id: "",
    slug: "",
    category: { fr: "", ar: "" },
    title: { fr: "", ar: "" },
    summary: { fr: "", ar: "" },
    intro: { fr: "", ar: "" },
    bullets: [{ fr: "", ar: "" }],
    story: { fr: "", ar: "" },
    image: "/photos/paniers.jpg",
    imageAlt: { fr: "", ar: "" },
    monthlyGoalMad: 0,
    published: true,
    order: 99,
    updatedAt: "",
  };
}

export function ActionsPanel({
  actions,
  media,
  onChange,
  onMediaChange,
  onNotify,
}: {
  actions: ActionItem[];
  media: MediaAsset[];
  onChange: (next: ActionItem[]) => void;
  onMediaChange: (next: MediaAsset[]) => void;
  onNotify: (type: "ok" | "error", message: string) => void;
}) {
  const [editing, setEditing] = useState<ActionItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const isEdit = Boolean(editing.id);
      const res = await adminFetch("/api/admin/actions", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...editing,
          bullets: editing.bullets.filter((b) => b.fr.trim() || b.ar.trim()),
        }),
      });
      const json = (await res.json()) as { actions?: ActionItem[]; error?: string };
      if (!res.ok) throw new Error(json.error || "Erreur d'enregistrement");
      if (json.actions) onChange(json.actions);
      setEditing(null);
      onNotify("ok", isEdit ? "Action mise à jour." : "Nouvelle action ajoutée.");
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Erreur.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      const res = await adminFetch(`/api/admin/actions?id=${encodeURIComponent(deleteId)}`, {
        method: "DELETE",
      });
      const json = (await res.json()) as { actions?: ActionItem[]; error?: string };
      if (!res.ok) throw new Error(json.error || "Suppression impossible");
      if (json.actions) onChange(json.actions);
      onNotify("ok", "Action supprimée.");
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Erreur.");
    } finally {
      setDeleteId(null);
    }
  };

  const handleTogglePublished = async (item: ActionItem) => {
    try {
      const res = await adminFetch("/api/admin/actions", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...item, published: !item.published }),
      });
      const json = (await res.json()) as { actions?: ActionItem[]; error?: string };
      if (!res.ok) throw new Error(json.error || "Erreur");
      if (json.actions) onChange(json.actions);
      onNotify("ok", !item.published ? "Action publiée." : "Action passée en brouillon.");
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Erreur.");
    }
  };

  const handleMove = async (index: number, delta: -1 | 1) => {
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= actions.length) return;
    const list = [...actions];
    const [moved] = list.splice(index, 1);
    list.splice(targetIdx, 0, moved);
    const orderedIds = list.map((a) => a.id);
    const res = await adminFetch("/api/admin/actions", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds }),
    });
    const json = (await res.json()) as { actions?: ActionItem[] };
    if (res.ok && json.actions) {
      onChange(json.actions);
      onNotify("ok", "Ordre mis à jour.");
    }
  };

  const updateBullet = (idx: number, next: BilingualText) => {
    if (!editing) return;
    const copy = [...editing.bullets];
    copy[idx] = next;
    setEditing({ ...editing, bullets: copy });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-medium text-ink">Nos actions</h2>
          <p className="mt-1 text-sm text-muted">
            Ajoutez, réorganisez, modifiez ou masquez les programmes présentés sur le site.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setEditing(emptyAction())}
          className="inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-primary-fg shadow-sm hover:bg-primary-hover"
        >
          <Plus className="h-4 w-4" />
          Nouvelle action
        </button>
      </div>

      {editing && (
        <form
          onSubmit={handleSave}
          className="card-warm space-y-5 border-gold/60 p-6 shadow-md"
        >
          <div className="flex items-center justify-between border-b border-line pb-3">
            <h3 className="font-display text-2xl font-medium text-ink">
              {editing.id ? "Modifier l’action" : "Créer une action"}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-full p-1.5 text-muted hover:bg-bg"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <BilingualField
            label="Titre"
            required
            value={editing.title}
            onChange={(v) => setEditing({ ...editing, title: v })}
          />
          <BilingualField
            label="Catégorie"
            value={editing.category}
            onChange={(v) => setEditing({ ...editing, category: v })}
            placeholderFr="Ex. Familles"
            placeholderAr="مثال: الأسر"
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted">
                Slug URL
              </label>
              <input
                type="text"
                value={editing.slug}
                onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                placeholder="ex: aide-hiver (auto si vide)"
                className="mt-1.5 w-full rounded-xl border border-line bg-bg/50 px-3.5 py-2 text-sm font-mono focus:border-gold focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted">
                Budget mensuel indicatif (MAD)
              </label>
              <input
                type="number"
                min={0}
                value={editing.monthlyGoalMad ?? 0}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    monthlyGoalMad: parseInt(e.target.value || "0", 10),
                  })
                }
                className="mt-1.5 w-full rounded-xl border border-line bg-bg/50 px-3.5 py-2 text-sm focus:border-gold focus:outline-none"
              />
            </div>
            <label className="mt-6 flex items-center gap-2 text-sm font-medium text-ink">
              <input
                type="checkbox"
                checked={editing.published}
                onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
                className="h-4 w-4 accent-forest"
              />
              Publiée sur le site
            </label>
          </div>

          <BilingualField
            label="Résumé court (cartes)"
            multiline
            rows={2}
            value={editing.summary}
            onChange={(v) => setEditing({ ...editing, summary: v })}
          />
          <BilingualField
            label="Introduction détaillée"
            multiline
            rows={3}
            value={editing.intro}
            onChange={(v) => setEditing({ ...editing, intro: v })}
          />

          <div className="space-y-3 rounded-2xl border border-line bg-bg/40 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                Points « En pratique »
              </span>
              <button
                type="button"
                onClick={() =>
                  setEditing({
                    ...editing,
                    bullets: [...editing.bullets, { fr: "", ar: "" }],
                  })
                }
                className="inline-flex items-center gap-1 rounded-full bg-surface px-3 py-1 text-xs font-semibold text-forest border border-line hover:border-gold"
              >
                <Plus className="h-3 w-3" /> Ajouter un point
              </button>
            </div>
            {editing.bullets.map((b, idx) => (
              <div key={idx} className="relative rounded-xl border border-line/70 bg-surface p-3">
                <BilingualField
                  label={`Point ${idx + 1}`}
                  value={b}
                  onChange={(next) => updateBullet(idx, next)}
                  multiline
                  rows={2}
                />
                {editing.bullets.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        bullets: editing.bullets.filter((_, i) => i !== idx),
                      })
                    }
                    className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline"
                  >
                    <Trash2 className="h-3 w-3" /> Retirer ce point
                  </button>
                )}
              </div>
            ))}
          </div>

          <BilingualField
            label="Récit / citation terrain"
            multiline
            rows={2}
            value={editing.story}
            onChange={(v) => setEditing({ ...editing, story: v })}
          />

          <ImageFieldPicker
            label="Photo d'illustration"
            value={editing.image}
            onChange={(url) => setEditing({ ...editing, image: url })}
            media={media}
            onMediaAdded={onMediaChange}
          />
          <BilingualField
            label="Texte alternatif (accessibilité)"
            value={editing.imageAlt}
            onChange={(v) => setEditing({ ...editing, imageAlt: v })}
          />

          <div className="flex justify-end gap-2.5 border-t border-line pt-4">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-full border border-line px-5 py-2 text-xs font-semibold"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-forest px-6 py-2 text-xs font-semibold text-forest-fg hover:bg-forest-hover disabled:opacity-60"
            >
              {saving ? "Enregistrement..." : "Enregistrer l'action"}
            </button>
          </div>
        </form>
      )}

      {/* List */}
      <div className="grid gap-4">
        {actions.map((item, idx) => (
          <div
            key={item.id}
            className="card-warm flex flex-col gap-4 p-4 sm:flex-row sm:items-center"
          >
            <img
              src={sanitizeImageSrc(item.image)}
              alt={item.title.fr}
              className="h-24 w-full shrink-0 rounded-xl object-cover sm:w-32"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-gold-soft/75 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-forest">
                  {item.category.fr}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                    item.published
                      ? "bg-forest/10 text-forest"
                      : "bg-bg text-muted"
                  }`}
                >
                  {item.published ? "Publiée" : "Brouillon"}
                </span>
                {item.monthlyGoalMad ? (
                  <span className="text-[11px] text-muted">
                    Budget : {formatMad(item.monthlyGoalMad, "fr")}/mois
                  </span>
                ) : null}
              </div>
              <h3 className="mt-1 font-display text-xl font-medium text-ink">
                {item.title.fr}
              </h3>
              <p className="mt-0.5 line-clamp-1 text-xs text-muted">{item.summary.fr}</p>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                disabled={idx === 0}
                onClick={() => handleMove(idx, -1)}
                className="rounded-full border border-line p-2 text-muted hover:border-gold hover:text-ink disabled:opacity-30"
                title="Monter"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={idx === actions.length - 1}
                onClick={() => handleMove(idx, 1)}
                className="rounded-full border border-line p-2 text-muted hover:border-gold hover:text-ink disabled:opacity-30"
                title="Descendre"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleTogglePublished(item)}
                className="rounded-full border border-line p-2 text-muted hover:border-gold hover:text-ink"
                title={item.published ? "Passer en brouillon" : "Publier"}
              >
                {item.published ? (
                  <Eye className="h-3.5 w-3.5 text-forest" />
                ) : (
                  <EyeOff className="h-3.5 w-3.5" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setEditing(item)}
                className="rounded-full border border-line p-2 text-ink hover:border-gold"
                title="Modifier"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setDeleteId(item.id)}
                className="rounded-full border border-line p-2 text-muted hover:border-primary/40 hover:text-primary"
                title="Supprimer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmModal
        open={Boolean(deleteId)}
        title="Supprimer cette action ?"
        description="Elle sera retirée immédiatement de la page Nos actions et de l'accueil."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
