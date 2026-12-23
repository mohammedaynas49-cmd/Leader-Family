"use client";
import { adminFetch } from "./admin-fetch";

import { useState } from "react";
import { Eye, EyeOff, Pencil, Plus, Star, Trash2, X } from "lucide-react";
import type { BilingualText, MediaAsset, NewsItem } from "@/lib/types";
import { formatDate, sanitizeImageSrc } from "@/lib/i18n";
import { BilingualField, ConfirmModal, ImageFieldPicker } from "./AdminPrimitives";

function emptyNews(): NewsItem {
  return {
    id: "",
    slug: "",
    category: { fr: "Terrain", ar: "الميدان" },
    date: new Date().toISOString().slice(0, 10),
    title: { fr: "", ar: "" },
    excerpt: { fr: "", ar: "" },
    paragraphs: [{ fr: "", ar: "" }],
    image: "/photos/coran.jpg",
    imageAlt: { fr: "", ar: "" },
    featured: false,
    published: true,
    updatedAt: "",
  };
}

export function NewsPanel({
  news,
  media,
  onChange,
  onMediaChange,
  onNotify,
}: {
  news: NewsItem[];
  media: MediaAsset[];
  onChange: (next: NewsItem[]) => void;
  onMediaChange: (next: MediaAsset[]) => void;
  onNotify: (type: "ok" | "error", message: string) => void;
}) {
  const [editing, setEditing] = useState<NewsItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const isEdit = Boolean(editing.id);
      const cleanParagraphs = editing.paragraphs.filter((p) => p.fr.trim() || p.ar.trim());
      if (cleanParagraphs.length === 0) {
        onNotify("error", "Ajoutez au moins un paragraphe.");
        setSaving(false);
        return;
      }
      const res = await adminFetch("/api/admin/news", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...editing, paragraphs: cleanParagraphs }),
      });
      const json = (await res.json()) as { news?: NewsItem[]; error?: string };
      if (!res.ok) throw new Error(json.error || "Erreur");
      if (json.news) onChange(json.news);
      setEditing(null);
      onNotify("ok", isEdit ? "Article modifié." : "Article publié.");
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Erreur.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    const res = await adminFetch(`/api/admin/news?id=${encodeURIComponent(deleteId)}`, {
      method: "DELETE",
    });
    const json = (await res.json()) as { news?: NewsItem[]; error?: string };
    if (res.ok && json.news) {
      onChange(json.news);
      onNotify("ok", "Article supprimé.");
    } else {
      onNotify("error", json.error || "Suppression impossible.");
    }
    setDeleteId(null);
  };

  const quickToggle = async (item: NewsItem, field: "featured" | "published") => {
    const res = await adminFetch("/api/admin/news", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...item, [field]: !item[field] }),
    });
    const json = (await res.json()) as { news?: NewsItem[] };
    if (res.ok && json.news) {
      onChange(json.news);
      onNotify("ok", "Statut de l’article mis à jour.");
    }
  };

  const updatePara = (idx: number, next: BilingualText) => {
    if (!editing) return;
    const copy = [...editing.paragraphs];
    copy[idx] = next;
    setEditing({ ...editing, paragraphs: copy });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-medium text-ink">Actualités</h2>
          <p className="mt-1 text-sm text-muted">
            Publiez des comptes rendus de terrain, mettez un article à la une ou retirez une ancienne nouvelle.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setEditing(emptyNews())}
          className="inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-primary-fg shadow-sm hover:bg-primary-hover"
        >
          <Plus className="h-4 w-4" />
          Nouvel article
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="card-warm space-y-5 border-gold/60 p-6 shadow-md">
          <div className="flex items-center justify-between border-b border-line pb-3">
            <h3 className="font-display text-2xl font-medium text-ink">
              {editing.id ? "Modifier l’actualité" : "Rédiger une actualité"}
            </h3>
            <button type="button" onClick={() => setEditing(null)} className="rounded-full p-1.5 text-muted hover:bg-bg">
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
            placeholderFr="Urgence, Éducation, Terrain, Transparence"
            placeholderAr="طوارئ، تعليم، الميدان، الشفافية"
          />

          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted">
                Date
              </label>
              <input
                type="date"
                required
                value={editing.date}
                onChange={(e) => setEditing({ ...editing, date: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-line bg-bg/50 px-3.5 py-2 text-sm focus:border-gold focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted">
                Slug URL
              </label>
              <input
                type="text"
                value={editing.slug}
                onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                placeholder="auto si vide"
                className="mt-1.5 w-full rounded-xl border border-line bg-bg/50 px-3.5 py-2 text-sm font-mono focus:border-gold focus:outline-none"
              />
            </div>
            <label className="mt-6 flex items-center gap-2 text-sm font-medium text-ink">
              <input
                type="checkbox"
                checked={editing.featured}
                onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                className="h-4 w-4 accent-gold"
              />
              À la une (accueil)
            </label>
            <label className="mt-6 flex items-center gap-2 text-sm font-medium text-ink">
              <input
                type="checkbox"
                checked={editing.published}
                onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
                className="h-4 w-4 accent-forest"
              />
              Publié
            </label>
          </div>

          <BilingualField
            label="Chapô / résumé"
            multiline
            rows={2}
            value={editing.excerpt}
            onChange={(v) => setEditing({ ...editing, excerpt: v })}
          />

          <div className="space-y-3 rounded-2xl border border-line bg-bg/40 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                Paragraphes de l’article
              </span>
              <button
                type="button"
                onClick={() =>
                  setEditing({
                    ...editing,
                    paragraphs: [...editing.paragraphs, { fr: "", ar: "" }],
                  })
                }
                className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-3 py-1 text-xs font-semibold text-forest hover:border-gold"
              >
                <Plus className="h-3 w-3" /> Ajouter un paragraphe
              </button>
            </div>
            {editing.paragraphs.map((p, idx) => (
              <div key={idx} className="rounded-xl border border-line/70 bg-surface p-3">
                <BilingualField
                  label={`Paragraphe ${idx + 1}`}
                  value={p}
                  onChange={(next) => updatePara(idx, next)}
                  multiline
                  rows={3}
                />
                {editing.paragraphs.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        paragraphs: editing.paragraphs.filter((_, i) => i !== idx),
                      })
                    }
                    className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline"
                  >
                    <Trash2 className="h-3 w-3" /> Retirer ce paragraphe
                  </button>
                )}
              </div>
            ))}
          </div>

          <ImageFieldPicker
            label="Image principale"
            value={editing.image}
            onChange={(url) => setEditing({ ...editing, image: url })}
            media={media}
            onMediaAdded={onMediaChange}
          />
          <BilingualField
            label="Description photo (alt)"
            value={editing.imageAlt}
            onChange={(v) => setEditing({ ...editing, imageAlt: v })}
          />

          <div className="flex justify-end gap-2.5 border-t border-line pt-4">
            <button type="button" onClick={() => setEditing(null)} className="rounded-full border border-line px-5 py-2 text-xs font-semibold">
              Annuler
            </button>
            <button type="submit" disabled={saving} className="rounded-full bg-forest px-6 py-2 text-xs font-semibold text-forest-fg disabled:opacity-60">
              {saving ? "Enregistrement..." : "Enregistrer l’article"}
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-4">
        {news.map((item) => (
          <div key={item.id} className="card-warm flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
            <img
              src={sanitizeImageSrc(item.image)}
              alt={item.title.fr}
              className="h-24 w-full shrink-0 rounded-xl object-cover sm:w-32"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                <span className="rounded-full bg-gold-soft/75 px-2.5 py-0.5 font-semibold text-forest">
                  {item.category.fr}
                </span>
                <span className="text-muted">{formatDate(item.date, "fr")}</span>
                {item.featured && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 font-semibold text-primary">
                    <Star className="h-3 w-3" /> À la une
                  </span>
                )}
                {!item.published && (
                  <span className="rounded-full bg-bg px-2.5 py-0.5 font-semibold text-muted">
                    Brouillon
                  </span>
                )}
              </div>
              <h3 className="mt-1 font-display text-xl font-medium text-ink">
                {item.title.fr}
              </h3>
              <p className="mt-0.5 line-clamp-1 text-xs text-muted">{item.excerpt.fr}</p>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => quickToggle(item, "featured")}
                className="rounded-full border border-line p-2 hover:border-gold"
                title="Mettre à la une"
              >
                <Star className={`h-3.5 w-3.5 ${item.featured ? "fill-gold text-gold" : "text-muted"}`} />
              </button>
              <button
                type="button"
                onClick={() => quickToggle(item, "published")}
                className="rounded-full border border-line p-2 hover:border-gold"
                title={item.published ? "Masquer" : "Publier"}
              >
                {item.published ? <Eye className="h-3.5 w-3.5 text-forest" /> : <EyeOff className="h-3.5 w-3.5 text-muted" />}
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
                className="rounded-full border border-line p-2 text-muted hover:text-primary"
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
        title="Supprimer cet article ?"
        description="Il ne sera plus visible sur le site ni dans la page Actualités."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
