"use client";
import { adminFetch } from "./admin-fetch";

import { useState } from "react";
import { X, Image as ImageIcon, CheckCircle2, AlertCircle, Upload } from "lucide-react";
import type { BilingualText, MediaAsset } from "@/lib/types";
import { sanitizeImageSrc } from "@/lib/i18n";

export function ToastBanner({
  toast,
  onClose,
}: {
  toast: { type: "ok" | "error"; message: string } | null;
  onClose: () => void;
}) {
  if (!toast) return null;
  const ok = toast.type === "ok";
  return (
    <div
      className={`fixed bottom-5 end-5 z-50 flex max-w-md items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-medium shadow-xl ${
        ok
          ? "border-forest/25 bg-forest text-forest-fg"
          : "border-primary/30 bg-primary text-primary-fg"
      }`}
    >
      {ok ? (
        <CheckCircle2 className="h-4 w-4 shrink-0 text-gold-soft" />
      ) : (
        <AlertCircle className="h-4 w-4 shrink-0" />
      )}
      <span className="flex-1">{toast.message}</span>
      <button
        type="button"
        onClick={onClose}
        className="rounded-full p-0.5 opacity-80 hover:opacity-100"
        aria-label="Fermer"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

export function BilingualField({
  label,
  value,
  onChange,
  multiline = false,
  rows = 3,
  placeholderFr,
  placeholderAr,
  required = false,
}: {
  label: string;
  value: BilingualText;
  onChange: (next: BilingualText) => void;
  multiline?: boolean;
  rows?: number;
  placeholderFr?: string;
  placeholderAr?: string;
  required?: boolean;
}) {
  const inputCls =
    "w-full rounded-xl border border-line bg-bg/50 px-3.5 py-2 text-sm text-ink focus:border-gold focus:bg-surface focus:outline-none focus:ring-2 focus:ring-gold/20";
  return (
    <div className="space-y-2">
      <div className="text-xs font-semibold uppercase tracking-wider text-muted">
        {label} {required && <span className="text-primary">*</span>}
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <div>
          <span className="mb-1 block text-[11px] font-medium text-muted">Français</span>
          {multiline ? (
            <textarea
              rows={rows}
              required={required}
              value={value.fr}
              placeholder={placeholderFr}
              onChange={(e) => onChange({ ...value, fr: e.target.value })}
              className={inputCls}
            />
          ) : (
            <input
              type="text"
              required={required}
              value={value.fr}
              placeholder={placeholderFr}
              onChange={(e) => onChange({ ...value, fr: e.target.value })}
              className={inputCls}
            />
          )}
        </div>
        <div>
          <span className="mb-1 block text-[11px] font-medium text-muted">العربية (RTL)</span>
          {multiline ? (
            <textarea
              rows={rows}
              dir="rtl"
              value={value.ar}
              placeholder={placeholderAr}
              onChange={(e) => onChange({ ...value, ar: e.target.value })}
              className={inputCls}
            />
          ) : (
            <input
              type="text"
              dir="rtl"
              value={value.ar}
              placeholder={placeholderAr}
              onChange={(e) => onChange({ ...value, ar: e.target.value })}
              className={inputCls}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export function ImageFieldPicker({
  label,
  value,
  onChange,
  media,
  onMediaAdded,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  media: MediaAsset[];
  onMediaAdded: (nextMedia: MediaAsset[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const handleUpload = async (file?: File | null) => {
    if (!file) return;
    setUploading(true);
    setUploadError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("altFr", file.name);
      const res = await adminFetch("/api/admin/media", { method: "POST", body: fd });
      const json = (await res.json()) as {
        media?: MediaAsset[];
        asset?: MediaAsset;
        error?: string;
      };
      if (!res.ok) throw new Error(json.error || "Upload échoué");
      if (json.media) onMediaAdded(json.media);
      if (json.asset) onChange(json.asset.url);
      setOpen(false);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload impossible");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="text-xs font-semibold uppercase tracking-wider text-muted">{label}</div>
      <div className="flex flex-wrap items-center gap-3">
        <img
          src={sanitizeImageSrc(value)}
          alt="Aperçu"
          className="h-14 w-20 rounded-xl border border-line object-cover bg-bg"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/photos/paniers.jpg ou https://..."
          className="min-w-0 flex-1 rounded-xl border border-line bg-bg/50 px-3.5 py-2 text-xs text-ink focus:border-gold focus:outline-none"
        />
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:border-gold"
        >
          <ImageIcon className="h-3.5 w-3.5" />
          <span>Choisir</span>
        </button>
      </div>

      {open && (
        <div className="rounded-2xl border border-line bg-bg/60 p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-ink">
              Sélectionner dans la médiathèque
            </span>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-forest px-3 py-1.5 text-xs font-semibold text-forest-fg hover:bg-forest-hover">
              <Upload className="h-3.5 w-3.5" />
              <span>{uploading ? "Import..." : "Importer une image"}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => handleUpload(e.target.files?.[0])}
              />
            </label>
          </div>
          {uploadError && <p className="mb-2 text-xs text-primary">{uploadError}</p>}
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {media.map((m) => {
              const selected = value === m.url;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    onChange(m.url);
                    setOpen(false);
                  }}
                  className={`group overflow-hidden rounded-xl border-2 text-start transition ${
                    selected ? "border-primary" : "border-transparent hover:border-gold"
                  }`}
                >
                  <img
                    src={sanitizeImageSrc(m.url)}
                    alt={m.name}
                    className="aspect-[4/3] w-full object-cover"
                  />
                  <div className="truncate bg-surface px-1.5 py-1 text-[10px] text-muted">
                    {m.name}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = "Supprimer",
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4 backdrop-blur-xs"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md rounded-3xl border border-line bg-surface p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="font-display text-2xl font-medium text-ink">{title}</h3>
        <p className="mt-2 text-sm text-muted">{description}</p>
        <div className="mt-6 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full border border-line px-4 py-2 text-xs font-semibold text-ink hover:bg-bg"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-full bg-primary px-5 py-2 text-xs font-semibold text-primary-fg hover:bg-primary-hover"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
