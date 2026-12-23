"use client";

import { useState } from "react";
import Link from "next/link";
import type { Locale, TransparencySlice } from "@/lib/types";
import { formatMad, pick } from "@/lib/i18n";

interface TransparencyWidgetProps {
  slices: TransparencySlice[];
  locale: Locale;
  simulatorTitle: string;
  showSimulator?: boolean;
}

export function TransparencyWidget({
  slices,
  locale,
  simulatorTitle,
  showSimulator = true,
}: TransparencyWidgetProps) {
  const [amount, setAmount] = useState(500);
  const [activeId, setActiveId] = useState<string | null>(slices[0]?.id ?? null);

  const total = slices.reduce((acc, s) => acc + s.percentage, 0) || 100;
  const radius = 74;
  const circumference = 2 * Math.PI * radius;

  let cumulative = 0;
  const segments = slices.map((slice) => {
    const ratio = slice.percentage / total;
    const strokeLength = ratio * circumference;
    const offset = -cumulative * circumference;
    cumulative += ratio;
    return { slice, strokeLength, offset };
  });

  const activeSlice = slices.find((s) => s.id === activeId) ?? slices[0];
  const presets = [100, 250, 500, 1000, 2500];

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
      {/* Donut chart */}
      <div className="flex flex-col items-center justify-center lg:col-span-5">
        <div className="relative h-56 w-56 sm:h-64 sm:w-64">
          <svg
            viewBox="0 0 200 200"
            className="h-full w-full -rotate-90"
            role="img"
            aria-label={locale === "ar" ? "توزيع التبرعات" : "Répartition d'un don"}
          >
            <circle
              cx="100"
              cy="100"
              r={radius}
              fill="none"
              stroke="#e3d7c6"
              strokeWidth="22"
            />
            {segments.map(({ slice, strokeLength, offset }) => {
              const isSelected = activeSlice?.id === slice.id;
              return (
                <circle
                  key={slice.id}
                  cx="100"
                  cy="100"
                  r={radius}
                  fill="none"
                  stroke={slice.color}
                  strokeWidth={isSelected ? 26 : 21}
                  strokeDasharray={`${strokeLength} ${circumference}`}
                  strokeDashoffset={offset}
                  className="cursor-pointer transition-all duration-300"
                  onMouseEnter={() => setActiveId(slice.id)}
                  onClick={() => setActiveId(slice.id)}
                />
              );
            })}
          </svg>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
            <span className="font-display text-4xl font-semibold text-ink">
              {activeSlice ? `${activeSlice.percentage}%` : "100%"}
            </span>
            <span className="mt-1 text-xs font-medium text-muted">
              {activeSlice ? pick(activeSlice.label, locale) : ""}
            </span>
          </div>
        </div>
      </div>

      {/* Breakdown bars + live simulator */}
      <div className="space-y-5 lg:col-span-7">
        <div className="space-y-3.5">
          {slices.map((slice) => {
            const isSelected = activeSlice?.id === slice.id;
            const shareMad = (amount * slice.percentage) / total;
            return (
              <button
                key={slice.id}
                type="button"
                onMouseEnter={() => setActiveId(slice.id)}
                onClick={() => setActiveId(slice.id)}
                className={`w-full rounded-2xl border p-4 text-start transition ${
                  isSelected
                    ? "border-gold bg-surface shadow-sm"
                    : "border-line bg-surface/65 hover:border-line hover:bg-surface"
                }`}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="h-3 w-3 shrink-0 rounded-full"
                      style={{ backgroundColor: slice.color }}
                    />
                    <span className="font-display text-lg font-semibold text-ink">
                      {pick(slice.label, locale)}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2.5">
                    {showSimulator && (
                      <span className="rounded-full bg-gold-soft/60 px-2.5 py-0.5 text-xs font-semibold text-ink">
                        {formatMad(shareMad, locale)}
                      </span>
                    )}
                    <span className="font-display text-2xl font-semibold text-ink" dir="ltr">
                      {slice.percentage} %
                    </span>
                  </div>
                </div>
                <p className="mt-1.5 text-sm text-muted">
                  {pick(slice.description, locale)}
                </p>
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-bg">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(100, (slice.percentage / total) * 100)}%`,
                      backgroundColor: slice.color,
                    }}
                  />
                </div>
              </button>
            );
          })}
        </div>

        {showSimulator && (
          <div className="rounded-2xl border border-dashed border-gold/60 bg-gold-soft/28 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-ink">
                {simulatorTitle}
              </span>
              <Link
                href={`/don?montant=${amount}`}
                className="text-xs font-semibold text-primary underline underline-offset-4 hover:text-primary-hover"
              >
                {locale === "ar"
                  ? `تقديم تبرع بقيمة ${formatMad(amount, locale)}`
                  : `Donner ${formatMad(amount, locale)} →`}
              </Link>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {presets.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setAmount(val)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    amount === val
                      ? "bg-forest text-forest-fg"
                      : "border border-line bg-surface text-ink hover:border-gold"
                  }`}
                >
                  {formatMad(val, locale)}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
