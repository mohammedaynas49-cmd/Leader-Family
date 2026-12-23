"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowLeft } from "lucide-react";
import type { ActionItem, Locale } from "@/lib/types";
import { pick, sanitizeImageSrc } from "@/lib/i18n";

export function ActionsExplorer({
  actions,
  locale,
  detailCta,
}: {
  actions: ActionItem[];
  locale: Locale;
  detailCta: string;
}) {
  const ar = locale === "ar";
  const [activeCat, setActiveCat] = useState("all");
  const Arrow = ar ? ArrowLeft : ArrowRight;

  const categories = Array.from(new Set(actions.map((a) => pick(a.category, locale))));
  const filtered =
    activeCat === "all"
      ? actions
      : actions.filter((a) => pick(a.category, locale) === activeCat);

  return (
    <div>
      <div className="mb-8 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveCat("all")}
          className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
            activeCat === "all"
              ? "bg-forest text-forest-fg"
              : "border border-line bg-surface text-ink hover:border-gold"
          }`}
        >
          {ar ? "كل البرامج" : "Toutes"} ({actions.length})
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

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((action) => (
          <Link
            key={action.id}
            href={`/actions/${action.slug}`}
            className="card-warm card-warm-hover group flex flex-col overflow-hidden"
          >
            <div className="aspect-[4/3] w-full overflow-hidden bg-bg">
              <img
                src={sanitizeImageSrc(action.image)}
                alt={pick(action.imageAlt, locale)}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
            </div>
            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <span className="inline-block rounded-full bg-gold-soft/75 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-forest">
                  {pick(action.category, locale)}
                </span>
                <h2 className="mt-3 font-display text-2xl font-medium text-ink">
                  {pick(action.title, locale)}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {pick(action.summary, locale)}
                </p>
              </div>
              <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                <span>{detailCta}</span>
                <Arrow className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
