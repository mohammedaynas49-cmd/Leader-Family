"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowLeft } from "lucide-react";
import type { DonationTier, Locale } from "@/lib/types";
import { pick } from "@/lib/i18n";

interface QuickDonationBandProps {
  tiers: DonationTier[];
  locale: Locale;
  eyebrow: string;
  title: string;
  otherLabel: string;
}

export function QuickDonationBand({
  tiers,
  locale,
  eyebrow,
  title,
  otherLabel,
}: QuickDonationBandProps) {
  const defaultTier = tiers.find((t) => t.amountMad === 250) ?? tiers[0];
  const [selectedId, setSelectedId] = useState(defaultTier?.id ?? "");
  const selected = tiers.find((t) => t.id === selectedId) ?? defaultTier;
  const Arrow = locale === "ar" ? ArrowLeft : ArrowRight;

  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="relative overflow-hidden rounded-3xl border border-line bg-surface p-8 shadow-sm sm:p-12">
        <div className="arch-texture pointer-events-none absolute inset-0 opacity-50" />
        <div className="relative max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            {eyebrow}
          </p>
          <h2 className="mt-2 font-display text-3xl font-medium tracking-tight text-ink sm:text-4xl">
            {title}
          </h2>
          {selected && (
            <p className="mt-4 min-h-[3.25rem] text-base leading-relaxed text-muted sm:text-lg">
              <strong className="font-semibold text-ink">
                {pick(selected.label, locale)}
              </strong>{" "}
              — {pick(selected.impact, locale)}
            </p>
          )}

          <div className="mt-7 flex flex-wrap gap-2.5">
            {tiers.map((tier) => {
              const active = selected?.id === tier.id;
              return (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => setSelectedId(tier.id)}
                  className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                    active
                      ? "bg-forest text-forest-fg shadow-sm"
                      : "border border-line bg-bg/70 text-ink hover:border-gold hover:bg-gold-soft/40"
                  }`}
                >
                  {pick(tier.label, locale)}
                </button>
              );
            })}
            <Link
              href={selected ? `/don?montant=${selected.amountMad}` : "/don"}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-fg shadow-sm transition hover:bg-primary-hover"
            >
              <span>{otherLabel}</span>
              <Arrow className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
