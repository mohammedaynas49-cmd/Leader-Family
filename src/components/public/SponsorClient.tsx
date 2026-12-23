"use client";

import { useState } from "react";
import { BookOpen, CheckCircle2, MapPin, ShieldCheck, X } from "lucide-react";
import type { ChildStatus, Locale, SponsoredChild } from "@/lib/types";
import { formatMad, pick } from "@/lib/i18n";

interface SponsorClientProps {
  childrenList: SponsoredChild[];
  locale: Locale;
  privacyNote: string;
}

const STATUS_STYLE: Record<ChildStatus, { bg: string; fr: string; ar: string }> = {
  disponible: {
    bg: "bg-forest/10 text-forest border-forest/20",
    fr: "Disponible",
    ar: "متاح للكفالة",
  },
  en_cours: {
    bg: "bg-gold-soft text-ink border-gold/30",
    fr: "Demande en cours",
    ar: "قيد المعالجة",
  },
  parraine: {
    bg: "bg-bg text-muted border-line",
    fr: "Parrainé",
    ar: "مكفول",
  },
};

export function SponsorClient({ childrenList, locale, privacyNote }: SponsorClientProps) {
  const ar = locale === "ar";
  const [filter, setFilter] = useState<"all" | ChildStatus>("all");
  const [selected, setSelected] = useState<SponsoredChild | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);

  const filtered = childrenList.filter((c) => filter === "all" || c.status === filter);

  const openSponsor = (child: SponsoredChild) => {
    setSelected(child);
    setError("");
    setConfirmedRef(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "parrainage",
          name,
          phone,
          email,
          city,
          childId: selected.id,
          childName: selected.pseudonym.fr,
          amountMad: selected.monthlyMad,
          frequency: "mensuel",
          message,
        }),
      });
      const json = (await res.json()) as { reference?: string; error?: string };
      if (!res.ok) throw new Error(json.error || "Erreur d'envoi");
      setConfirmedRef(json.reference || "DAK-OK");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors de l'envoi.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {/* Privacy banner */}
      <div className="mb-8 flex items-start gap-3 rounded-2xl border border-forest/20 bg-forest/5 p-5 text-sm text-ink/90">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-forest" />
        <p className="leading-relaxed">{privacyNote}</p>
      </div>

      {/* Filters */}
      <div className="mb-7 flex flex-wrap gap-2">
        {(["all", "disponible", "en_cours", "parraine"] as const).map((st) => {
          const active = filter === st;
          const label =
            st === "all"
              ? `${ar ? "الكل" : "Tous"} (${childrenList.length})`
              : ar
                ? STATUS_STYLE[st].ar
                : STATUS_STYLE[st].fr;
          return (
            <button
              key={st}
              type="button"
              onClick={() => setFilter(st)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                active
                  ? "bg-forest text-forest-fg"
                  : "border border-line bg-surface text-ink hover:border-gold"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Cards grid — strictly NO photos for privacy */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((child) => {
          const style = STATUS_STYLE[child.status];
          const initial = pick(child.pseudonym, locale).charAt(0).toUpperCase();
          return (
            <div
              key={child.id}
              className="card-warm card-warm-hover flex flex-col justify-between p-6"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold-soft font-display text-xl font-semibold text-forest">
                      {initial}
                    </div>
                    <div>
                      <h3 className="font-display text-xl font-semibold text-ink">
                        {pick(child.pseudonym, locale)}
                      </h3>
                      <p className="text-xs text-muted">
                        {child.age} {ar ? "سنوات" : "ans"} · {pick(child.grade, locale)}
                      </p>
                    </div>
                  </div>
                  <span className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${style.bg}`}>
                    {ar ? style.ar : style.fr}
                  </span>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-muted">
                  {pick(child.note, locale)}
                </p>

                <div className="mt-4 flex flex-wrap gap-2 text-xs text-ink/80">
                  <span className="inline-flex items-center gap-1 rounded-full bg-bg px-2.5 py-1">
                    <MapPin className="h-3 w-3 text-gold" />
                    {pick(child.city, locale)}
                  </span>
                  {child.quranCircle && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-gold-soft/60 px-2.5 py-1">
                      <BookOpen className="h-3 w-3 text-forest" />
                      {ar ? "حلقة القرآن" : "Cercle de Coran"}
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-line/80 pt-4">
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-muted">
                    {ar ? "الاحتياج الشهري" : "Besoin mensuel"}
                  </div>
                  <div className="font-display text-xl font-semibold text-ink">
                    {formatMad(child.monthlyMad, locale)}
                  </div>
                </div>
                {child.status === "disponible" ? (
                  <button
                    type="button"
                    onClick={() => openSponsor(child)}
                    className="rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-fg transition hover:bg-primary-hover"
                  >
                    {ar ? "أريد الكفالة" : "Parrainer"}
                  </button>
                ) : (
                  <span className="text-xs font-medium text-muted">
                    {ar ? style.ar : style.fr}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal for sponsorship request */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4 backdrop-blur-xs"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-lg rounded-3xl border border-line bg-surface p-6 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-primary">
                  {ar ? "طلب كفالة شهرية" : "Intention de parrainage"}
                </p>
                <h3 className="mt-1 font-display text-2xl font-semibold text-ink">
                  {pick(selected.pseudonym, locale)} — {formatMad(selected.monthlyMad, locale)}
                  {ar ? " / شهر" : " / mois"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-full p-1.5 text-muted hover:bg-bg hover:text-ink"
                aria-label="Fermer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {confirmedRef ? (
              <div className="mt-6 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-forest" />
                <p className="mt-3 font-display text-xl font-medium text-ink">
                  {ar ? "تم تسجيل طلبكم بنجاح" : "Votre demande a été enregistrée"}
                </p>
                <p className="mt-1 text-sm text-muted">
                  {ar ? "المرجع : " : "Référence : "}
                  <strong className="font-mono text-ink">{confirmedRef}</strong>
                </p>
                <p className="mt-3 text-xs leading-relaxed text-muted">
                  {ar
                    ? "ستتواصل معكم أمينة (مسؤولة قطب الأيتام) لتوضيح تفاصيل المتابعة دون أي نشر للصور."
                    : "Amina (pôle orphelins) vous contactera pour organiser le parrainage et les deux lettres annuelles."}
                </p>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="mt-6 rounded-full bg-forest px-6 py-2.5 text-sm font-semibold text-forest-fg"
                >
                  {ar ? "إغلاق" : "Fermer"}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div>
                  <label className="text-sm font-medium text-ink">
                    {ar ? "الاسم الكامل *" : "Nom complet *"}
                  </label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-line bg-bg/50 px-3.5 py-2.5 text-sm focus:border-gold focus:outline-none"
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-sm font-medium text-ink">
                      {ar ? "الهاتف *" : "Téléphone *"}
                    </label>
                    <input
                      required
                      type="tel"
                      dir="ltr"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-line bg-bg/50 px-3.5 py-2.5 text-sm focus:border-gold focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-ink">
                      {ar ? "البريد الإلكتروني" : "Email"}
                    </label>
                    <input
                      type="email"
                      dir="ltr"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-line bg-bg/50 px-3.5 py-2.5 text-sm focus:border-gold focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-ink">
                    {ar ? "المدينة" : "Ville"}
                  </label>
                  <input
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-line bg-bg/50 px-3.5 py-2.5 text-sm focus:border-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-ink">
                    {ar ? "رسالة (اختياري)" : "Message (optionnel)"}
                  </label>
                  <textarea
                    rows={2}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-line bg-bg/50 px-3.5 py-2.5 text-sm focus:border-gold focus:outline-none"
                  />
                </div>
                {error && <p className="text-sm text-primary">{error}</p>}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-fg transition hover:bg-primary-hover disabled:opacity-60"
                >
                  {submitting
                    ? ar
                      ? "جارٍ الإرسال..."
                      : "Envoi..."
                    : ar
                      ? "إرسال طلب الكفالة"
                      : "Envoyer ma demande de parrainage"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
