"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, Clock } from "lucide-react";
import type { Locale, NewsItem } from "@/lib/types";
import { estimateReadingMinutes, formatDate, pick, sanitizeImageSrc } from "@/lib/i18n";

export function NewsExplorer({ news, locale }: { news: NewsItem[]; locale: Locale }) {
  const ar = locale === "ar";
  const [query, setQuery] = useState("");
  const [activeCat, setActiveCat] = useState("all");

  const categories = Array.from(new Set(news.map((n) => pick(n.category, locale))));
  const filtered = news.filter((item) => {
    const matchCat = activeCat === "all" || pick(item.category, locale) === activeCat;
    const q = query.trim().toLowerCase();
    const matchQ =
      !q ||
      pick(item.title, locale).toLowerCase().includes(q) ||
      pick(item.excerpt, locale).toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveCat("all")}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
              activeCat === "all"
                ? "bg-forest text-forest-fg"
                : "border border-line bg-surface text-ink hover:border-gold"
            }`}
          >
            {ar ? "الكل" : "Toutes"} ({news.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCat(cat)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                activeCat === cat
                  ? "bg-forest text-forest-fg"
                  : "border border-line bg-surface text-ink hover:border-gold"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={ar ? "ابحث في الأخبار..." : "Rechercher..."}
            className="w-full rounded-full border border-line bg-surface py-2 ps-10 pe-4 text-sm text-ink focus:border-gold focus:outline-none"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card-warm p-12 text-center text-sm text-muted">
          {ar ? "لا توجد أخبار مطابقة للبحث." : "Aucune actualité ne correspond à votre recherche."}
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <Link
              key={item.id}
              href={`/actualites/${item.slug}`}
              className="card-warm card-warm-hover group flex flex-col overflow-hidden"
            >
              <div className="aspect-[16/10] overflow-hidden bg-bg">
                <img
                  src={sanitizeImageSrc(item.image)}
                  alt={pick(item.imageAlt, locale)}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                  <span className="font-semibold text-primary">
                    {pick(item.category, locale)}
                  </span>
                  <span>·</span>
                  <span>{formatDate(item.date, locale)}</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {estimateReadingMinutes(item.paragraphs, locale)} min
                  </span>
                </div>
                <h2 className="mt-2.5 font-display text-xl font-semibold leading-snug text-ink group-hover:text-primary transition">
                  {pick(item.title, locale)}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {pick(item.excerpt, locale)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
