import type { BilingualText, Locale, SiteTextEntry } from "./types";

export const LOCALE_COOKIE = "dak_locale";

export function normalizeLocale(value?: string | null): Locale {
  return value === "ar" ? "ar" : "fr";
}

export function pick(text: BilingualText | undefined, locale: Locale): string {
  if (!text) return "";
  const val = locale === "ar" ? text.ar : text.fr;
  return val?.trim() ? val : text.fr || text.ar || "";
}

export function tKey(
  texts: Record<string, BilingualText>,
  key: string,
  locale: Locale,
  fallback = ""
): string {
  const entry = texts[key];
  if (!entry) return fallback;
  const chosen = locale === "ar" ? entry.ar : entry.fr;
  return chosen?.trim() ? chosen : entry.fr || fallback;
}

export function buildTextMap(entries: SiteTextEntry[]): Record<string, BilingualText> {
  const map: Record<string, BilingualText> = {};
  for (const item of entries) {
    map[item.key] = { fr: item.fr, ar: item.ar };
  }
  return map;
}

export function formatDate(isoDate: string, locale: Locale): string {
  const parsed = new Date(isoDate.length === 10 ? `${isoDate}T12:00:00Z` : isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-MA" : "fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parsed);
}

export function formatDateTime(isoDate: string | undefined, locale: Locale): string {
  if (!isoDate) return locale === "ar" ? "غير متوفر" : "Jamais";
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-MA" : "fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsed);
}

export function formatMad(amount: number, locale: Locale): string {
  const num = new Intl.NumberFormat(locale === "ar" ? "fr-MA" : "fr-FR").format(
    Math.round(amount)
  );
  return locale === "ar" ? `${num} درهم` : `${num} MAD`;
}

export function estimateReadingMinutes(paragraphs: BilingualText[], locale: Locale): number {
  const text = paragraphs.map((p) => pick(p, locale)).join(" ");
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 180));
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function sanitizeHref(url?: string | null): string {
  if (!url) return "#";
  const trimmed = url.trim();
  if (
    trimmed.startsWith("/") ||
    trimmed.startsWith("#") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("mailto:") ||
    trimmed.startsWith("tel:")
  ) {
    return trimmed;
  }
  return "#";
}

export function sanitizeImageSrc(src?: string | null): string {
  if (!src) return "/photos/paniers.jpg";
  const trimmed = src.trim();
  if (
    trimmed.startsWith("/photos/") ||
    trimmed.startsWith("/uploads/") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("data:image/jpeg;base64,") ||
    trimmed.startsWith("data:image/png;base64,") ||
    trimmed.startsWith("data:image/webp;base64,")
  ) {
    return trimmed;
  }
  return "/photos/paniers.jpg";
}
