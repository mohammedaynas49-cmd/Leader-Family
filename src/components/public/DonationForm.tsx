"use client";

import { useState } from "react";
import { CheckCircle2, HeartHandshake, Printer, ShieldCheck } from "lucide-react";
import type { ActionItem, DonationTier, Locale, TransparencySlice } from "@/lib/types";
import { formatMad, pick } from "@/lib/i18n";

interface DonationFormProps {
  tiers: DonationTier[];
  actions: ActionItem[];
  transparency: TransparencySlice[];
  locale: Locale;
  initialAmount?: number;
  initialCause?: string;
  noticeText: string;
}

export function DonationForm({
  tiers,
  actions,
  transparency,
  locale,
  initialAmount,
  initialCause,
  noticeText,
}: DonationFormProps) {
  const ar = locale === "ar";
  const [frequency, setFrequency] = useState<"ponctuel" | "mensuel">("ponctuel");
  const [amountMad, setAmountMad] = useState<number>(
    initialAmount && initialAmount >= 10 ? initialAmount : 250
  );
  const [customInput, setCustomInput] = useState(
    initialAmount ? String(initialAmount) : "250"
  );
  const [cause, setCause] = useState(initialCause || "libre");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("Casablanca");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [receiptRef, setReceiptRef] = useState<string | null>(null);

  const totalPct = transparency.reduce((a, s) => a + s.percentage, 0) || 100;
  const matchedTier =
    tiers.find((t) => t.amountMad === amountMad) ??
    [...tiers].reverse().find((t) => amountMad >= t.amountMad);

  const handleSelectAmount = (val: number) => {
    setAmountMad(val);
    setCustomInput(String(val));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (amountMad < 10) {
      setError(ar ? "المبلغ الأدنى هو 10 دراهم." : "Le montant minimum est de 10 MAD.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "don",
          name,
          phone,
          email,
          city,
          amountMad,
          frequency,
          cause,
          message,
        }),
      });
      const json = (await res.json()) as { reference?: string; error?: string };
      if (!res.ok) throw new Error(json.error || "Erreur d'envoi");
      setReceiptRef(json.reference || "DAK-OK");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors de l'envoi.");
    } finally {
      setSubmitting(false);
    }
  };

  if (receiptRef) {
    return (
      <div className="card-warm p-8 text-center sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-forest/10 text-forest">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <h2 className="mt-5 font-display text-3xl font-medium text-ink">
          {ar ? "تم تسجيل نية تبرعكم بنجاح" : "Votre intention de don est enregistrée"}
        </h2>
        <p className="mt-2 text-sm text-muted">
          {ar
            ? "سيتواصل معكم فريقنا لترتيب التحويل البنكي أو الاستقبال في المقر."
            : "Notre équipe vous contactera rapidement pour convenir d’un virement ou d’un passage au local."}
        </p>
        <div className="mx-auto mt-6 max-w-md rounded-2xl border border-line bg-bg/70 p-5 text-start text-sm">
          <div className="flex justify-between py-1.5 border-b border-line/70">
            <span className="text-muted">{ar ? "المرجع" : "Référence"}</span>
            <span className="font-mono font-semibold text-ink">{receiptRef}</span>
          </div>
          <div className="flex justify-between py-1.5 border-b border-line/70">
            <span className="text-muted">{ar ? "المبلغ" : "Montant"}</span>
            <span className="font-semibold text-ink">
              {formatMad(amountMad, locale)} ({frequency === "mensuel" ? (ar ? "شهري" : "mensuel") : (ar ? "مرة واحدة" : "ponctuel")})
            </span>
          </div>
          <div className="flex justify-between py-1.5">
            <span className="text-muted">{ar ? "الاسم" : "Nom"}</span>
            <span className="font-medium text-ink">{name}</span>
          </div>
        </div>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-5 py-2.5 text-sm font-medium text-ink transition hover:border-gold"
          >
            <Printer className="h-4 w-4" />
            {ar ? "طباعة الملخص" : "Imprimer ce récapitulatif"}
          </button>
          <button
            type="button"
            onClick={() => {
              setReceiptRef(null);
              setName("");
              setPhone("");
              setEmail("");
              setMessage("");
            }}
            className="rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-forest-fg"
          >
            {ar ? "نية تبرع جديدة" : "Nouvelle intention"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-12">
      <div className="card-warm space-y-6 p-6 sm:p-8 lg:col-span-8">
        {/* Frequency */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-widest text-muted">
            {ar ? "وتيرة التبرع" : "Fréquence"}
          </label>
          <div className="mt-2.5 inline-flex rounded-full border border-line bg-bg p-1">
            {(["ponctuel", "mensuel"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFrequency(f)}
                className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
                  frequency === f
                    ? "bg-forest text-forest-fg shadow-sm"
                    : "text-muted hover:text-ink"
                }`}
              >
                {f === "ponctuel"
                  ? ar
                    ? "تبرع لمرة واحدة"
                    : "Don ponctuel"
                  : ar
                    ? "تبرع شهري"
                    : "Don mensuel"}
              </button>
            ))}
          </div>
        </div>

        {/* Amounts */}
        <div>
          <label className="text-xs font-semibold uppercase tracking-widest text-muted">
            {ar ? "اختر المبلغ (درهم مغربي)" : "Montant en dirhams (MAD)"}
          </label>
          <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            {tiers.map((tier) => {
              const active = amountMad === tier.amountMad;
              return (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => handleSelectAmount(tier.amountMad)}
                  className={`rounded-xl border px-3 py-3 text-sm font-semibold transition ${
                    active
                      ? "border-primary bg-primary text-primary-fg shadow-sm"
                      : "border-line bg-bg/60 text-ink hover:border-gold"
                  }`}
                >
                  {pick(tier.label, locale)}
                </button>
              );
            })}
          </div>
          <div className="mt-3 flex items-center gap-3">
            <label htmlFor="custom-amount" className="text-sm text-muted shrink-0">
              {ar ? "مبلغ آخر :" : "Autre montant :"}
            </label>
            <input
              id="custom-amount"
              type="number"
              min={10}
              max={1000000}
              value={customInput}
              onChange={(e) => {
                setCustomInput(e.target.value);
                const parsed = parseInt(e.target.value, 10);
                if (!Number.isNaN(parsed) && parsed > 0) setAmountMad(parsed);
              }}
              className="w-36 rounded-xl border border-line bg-bg/50 px-3.5 py-2 text-sm font-semibold text-ink focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/25"
            />
            <span className="text-sm font-medium text-muted">MAD</span>
          </div>
          {matchedTier && (
            <p className="mt-3 rounded-xl bg-gold-soft/45 px-4 py-2.5 text-xs leading-relaxed text-ink">
              {ar ? "الأثر الملموس : " : "Impact concret : "}
              {pick(matchedTier.impact, locale)}
            </p>
          )}
        </div>

        {/* Cause */}
        <div>
          <label htmlFor="cause-select" className="text-xs font-semibold uppercase tracking-widest text-muted">
            {ar ? "توجيه التبرع" : "Affectation"}
          </label>
          <select
            id="cause-select"
            value={cause}
            onChange={(e) => setCause(e.target.value)}
            className="mt-2 w-full rounded-xl border border-line bg-bg/50 px-4 py-3 text-sm text-ink focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/25"
          >
            <option value="libre">
              {ar ? "حسب الأولوية (قرار الفريق)" : "Là où le besoin est le plus urgent"}
            </option>
            {actions.map((a) => (
              <option key={a.id} value={a.slug}>
                {pick(a.title, locale)}
              </option>
            ))}
          </select>
        </div>

        {/* Donor fields */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="don-name" className="text-sm font-medium text-ink">
              {ar ? "الاسم الكامل *" : "Nom complet *"}
            </label>
            <input
              id="don-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={ar ? "مثال: نادية بنجلون" : "Ex. Nadia Benjelloun"}
              className="mt-1.5 w-full rounded-xl border border-line bg-bg/50 px-4 py-2.5 text-sm text-ink focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/25"
            />
          </div>
          <div>
            <label htmlFor="don-phone" className="text-sm font-medium text-ink">
              {ar ? "رقم الهاتف *" : "Téléphone *"}
            </label>
            <input
              id="don-phone"
              type="tel"
              required
              dir="ltr"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+212 6 XX XX XX XX"
              className="mt-1.5 w-full rounded-xl border border-line bg-bg/50 px-4 py-2.5 text-sm text-ink focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/25"
            />
          </div>
          <div>
            <label htmlFor="don-email" className="text-sm font-medium text-ink">
              {ar ? "البريد الإلكتروني" : "Email (optionnel)"}
            </label>
            <input
              id="don-email"
              type="email"
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="exemple@domaine.ma"
              className="mt-1.5 w-full rounded-xl border border-line bg-bg/50 px-4 py-2.5 text-sm text-ink focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/25"
            />
          </div>
          <div>
            <label htmlFor="don-city" className="text-sm font-medium text-ink">
              {ar ? "المدينة" : "Ville"}
            </label>
            <input
              id="don-city"
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-line bg-bg/50 px-4 py-2.5 text-sm text-ink focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/25"
            />
          </div>
        </div>

        <div>
          <label htmlFor="don-message" className="text-sm font-medium text-ink">
            {ar ? "ملاحظة للفريق (اختياري)" : "Message pour l'équipe (optionnel)"}
          </label>
          <textarea
            id="don-message"
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={
              ar
                ? "مثال: أفضل التواصل عبر الهاتف بعد الساعة 18:00 أو الزيارة صباح الثلاثاء."
                : "Ex. Préférence pour un virement bancaire ou un passage mardi matin."
            }
            className="mt-1.5 w-full rounded-xl border border-line bg-bg/50 px-4 py-2.5 text-sm text-ink focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/25"
          />
        </div>

        {error && (
          <p className="rounded-xl border border-primary/30 bg-primary/8 px-4 py-2.5 text-sm text-primary">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-primary-fg shadow-sm transition hover:bg-primary-hover disabled:opacity-60 sm:w-auto"
        >
          <HeartHandshake className="h-4 w-4" />
          <span>
            {submitting
              ? ar
                ? "جارٍ التسجيل..."
                : "Enregistrement..."
              : ar
                ? `تسجيل نية التبرع (${formatMad(amountMad, locale)})`
                : `Enregistrer mon intention (${formatMad(amountMad, locale)})`}
          </span>
        </button>
      </div>

      {/* Live Transparency sidebar */}
      <aside className="space-y-5 lg:col-span-4">
        <div className="card-warm p-6">
          <h3 className="font-display text-xl font-medium text-ink">
            {ar ? "توزيع تبرعكم بشفافية" : "Où ira votre don"}
          </h3>
          <p className="mt-1 text-xs text-muted">
            {ar
              ? `محاكاة لمبلغ ${formatMad(amountMad, locale)}`
              : `Répartition indicative pour ${formatMad(amountMad, locale)}`}
          </p>
          <div className="mt-5 space-y-3.5">
            {transparency.map((slice) => {
              const part = (amountMad * slice.percentage) / totalPct;
              return (
                <div key={slice.id}>
                  <div className="flex items-baseline justify-between text-sm">
                    <span className="font-medium text-ink">
                      {pick(slice.label, locale)}
                    </span>
                    <span className="font-semibold text-ink">
                      {formatMad(part, locale)}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-bg">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${(slice.percentage / totalPct) * 100}%`,
                        backgroundColor: slice.color,
                      }}
                    />
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted">{slice.percentage} %</div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-forest/15 bg-forest/5 p-5 text-xs leading-relaxed text-ink/85">
          <div className="flex items-center gap-2 font-semibold text-forest">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span>{ar ? "بدون اقتطاع إلكتروني" : "Aucun prélèvement en ligne"}</span>
          </div>
          <p className="mt-2">{noticeText}</p>
        </div>
      </aside>
    </form>
  );
}
