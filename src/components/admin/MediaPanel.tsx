"use client";
import { adminFetch } from "./admin-fetch";

import { useState } from "react";
import { Check, Copy, Link2, Trash2, Upload } from "lucide-react";
import type { MediaAsset } from "@/lib/types";
import { sanitizeImageSrc } from "@/lib/i18n";

export function MediaPanel({
  media,
  onChange,
  onNotify,
}: {
  media: MediaAsset[];
  onChange: (next: MediaAsset[]) => void;
  onNotify: (type: "ok" | "error", message: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [extUrl, setExtUrl] = useState("");
  const [extName, setExtName] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleFile = async (file?: File | null) => {
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("altFr", file.name);
      const res = await adminFetch("/api/admin/media", { method: "POST", body: fd });
      const json = (await res.json()) as { media?: MediaAsset[]; error?: string };
      if (!res.ok) throw new Error(json.error || "Import impossible");
      if (json.media) onChange(json.media);
      onNotify("ok", `Image « ${file.name} » ajoutée à la médiathèque.`);
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Erreur.");
    } finally {
      setUploading(false);
    }
  };

  const handleAddUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await adminFetch("/api/admin/media", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: extName || "Image externe", url: extUrl }),
    });
    const json = (await res.json()) as { media?: MediaAsset[]; error?: string };
    if (res.ok && json.media) {
      onChange(json.media);
      setExtUrl("");
      setExtName("");
      onNotify("ok", "Image externe ajoutée.");
    } else onNotify("error", json.error || "URL invalide.");
  };

  const handleDelete = async (id: string) => {
    const res = await adminFetch(`/api/admin/media?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    const json = (await res.json()) as { media?: MediaAsset[]; error?: string };
    if (res.ok && json.media) {
      onChange(json.media);
      onNotify("ok", "Image retirée.");
    } else onNotify("error", json.error || "Suppression impossible.");
  };

  const copyUrl = async (asset: MediaAsset) => {
    try {
      await navigator.clipboard.writeText(asset.url);
      setCopiedId(asset.id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-3xl font-medium text-ink">Médiathèque</h2>
        <p className="mt-1 text-sm text-muted">
          12 photos d’origine intégrées + import de vos propres visuels (JPG, PNG, WebP max 1,8 Mo) ou liens HTTPS.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="card-warm flex cursor-pointer flex-col items-center justify-center gap-2 border-dashed border-gold p-8 text-center transition hover:bg-gold-soft/30">
          <Upload className="h-7 w-7 text-gold" />
          <span className="font-display text-lg font-medium text-ink">
            {uploading ? "Import en cours..." : "Importer une photo depuis votre appareil"}
          </span>
          <span className="text-xs text-muted">JPG, PNG ou WebP · max 1,8 Mo</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
        </label>

        <form onSubmit={handleAddUrl} className="card-warm space-y-3 p-6">
          <div className="flex items-center gap-2 font-display text-lg font-medium text-ink">
            <Link2 className="h-5 w-5 text-gold" />
            <span>Ajouter via URL HTTPS</span>
          </div>
          <input
            required
            placeholder="Nom (ex. Rentrée 2026)"
            value={extName}
            onChange={(e) => setExtName(e.target.value)}
            className="w-full rounded-xl border border-line bg-bg/50 px-3.5 py-2 text-sm focus:border-gold focus:outline-none"
          />
          <input
            required
            type="url"
            placeholder="https://..."
            value={extUrl}
            onChange={(e) => setExtUrl(e.target.value)}
            className="w-full rounded-xl border border-line bg-bg/50 px-3.5 py-2 text-sm focus:border-gold focus:outline-none"
          />
          <button type="submit" className="rounded-full bg-forest px-5 py-2 text-xs font-semibold text-forest-fg">
            Ajouter à la médiathèque
          </button>
        </form>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {media.map((asset) => (
          <div key={asset.id} className="card-warm overflow-hidden">
            <div className="aspect-[4/3] bg-bg">
              <img src={sanitizeImageSrc(asset.url)} alt={asset.alt.fr} className="h-full w-full object-cover" />
            </div>
            <div className="p-3">
              <div className="truncate text-xs font-semibold text-ink">{asset.name}</div>
              <div className="mt-0.5 text-[10px] uppercase tracking-wider text-muted">
                {asset.source === "builtin" ? "Photo d'origine" : asset.source === "upload" ? "Importée" : "Externe"}
              </div>
              <div className="mt-2.5 flex items-center justify-between gap-1">
                <button
                  type="button"
                  onClick={() => copyUrl(asset)}
                  className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1 text-[10px] font-semibold hover:border-gold"
                >
                  {copiedId === asset.id ? <Check className="h-3 w-3 text-forest" /> : <Copy className="h-3 w-3" />}
                  {copiedId === asset.id ? "Copié" : "Copier"}
                </button>
                {asset.source !== "builtin" && (
                  <button
                    type="button"
                    onClick={() => handleDelete(asset.id)}
                    className="rounded-full p-1 text-muted hover:text-primary"
                    title="Supprimer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
