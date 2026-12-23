"use client";

import { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import type { Locale } from "@/lib/types";

export function VolunteerForm({ locale }: { locale: Locale }) {
  const ar = locale === "ar";
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("Casablanca");
  const [pole, setPole] = useState(ar ? "توزيع القفف" : "Distribution de paniers");
  const [availability, setAvailability] = useState(ar ? "صباح السبت" : "Samedi matin");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [refCode, setRefCode] = useState<string | null>(null);

  const poles = ar
    ? ["توزيع القفف", "الدعم المدرسي (الأربعاء)", "خلية الطوارئ", "حلقات تحفيظ القرآن", "الاستقبال والإدارة"]
    : [
        "Distribution de paniers",
        "Soutien scolaire (mercredi)",
        "Cellule urgence",
        "Cercles de Coran",
        "Accueil & dossiers",
      ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "benevolat",
          name,
          phone,
          email,
          city,
          pole,
          availability,
          message,
        }),
      });
      const json = (await res.json()) as { reference?: string; error?: string };
      if (!res.ok) throw new Error(json.error || "Erreur d'envoi");
      setRefCode(json.reference || "DAK-OK");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur d'envoi.");
    } finally {
      setSubmitting(false);
    }
  };

  if (refCode) {
    return (
      <div className="card-warm p-8 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-forest" />
        <h3 className="mt-4 font-display text-2xl font-medium text-ink">
          {ar ? "شكراً لرغبتكم في التطوع" : "Merci pour votre engagement"}
        </h3>
        <p className="mt-2 text-sm text-muted">
          {ar ? "تم تسجيل طلبكم بالمرجع " : "Votre demande est enregistrée sous la référence "}
          <strong className="font-mono text-ink">{refCode}</strong>.
        </p>
        <p className="mt-2 text-xs text-muted">
          {ar
            ? "سنتصل بكم قريباً أو نلتقي صباح الثلاثاء بالمقر."
            : "L'équipe vous rappellera très vite pour une première rencontre le mardi matin."}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="card-warm space-y-5 p-6 sm:p-8">
      <h2 className="font-display text-2xl font-medium text-ink">
        {ar ? "التسجيل كمتطوع" : "Rejoindre l’équipe"}
      </h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="text-sm font-medium text-ink">
            {ar ? "الاسم الكامل *" : "Nom complet *"}
          </label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-line bg-bg/50 px-4 py-2.5 text-sm focus:border-gold focus:outline-none"
          />
        </div>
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
            className="mt-1.5 w-full rounded-xl border border-line bg-bg/50 px-4 py-2.5 text-sm focus:border-gold focus:outline-none"
          />
        </div>
        <div>
          <label className="text-sm font-medium text-ink">
            {ar ? "البريد الإلكتروني" : "Email (optionnel)"}
          </label>
          <input
            type="email"
            dir="ltr"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-line bg-bg/50 px-4 py-2.5 text-sm focus:border-gold focus:outline-none"
          />
        </div>
        <div>
          <label className="text-sm font-medium text-ink">{ar ? "المدينة" : "Ville"}</label>
          <input
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-line bg-bg/50 px-4 py-2.5 text-sm focus:border-gold focus:outline-none"
          />
        </div>
        <div>
          <label className="text-sm font-medium text-ink">
            {ar ? "المجال المفضل" : "Pôle souhaité"}
          </label>
          <select
            value={pole}
            onChange={(e) => setPole(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-line bg-bg/50 px-4 py-2.5 text-sm focus:border-gold focus:outline-none"
          >
            {poles.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-sm font-medium text-ink">
            {ar ? "أوقات التفرغ" : "Disponibilité"}
          </label>
          <input
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
            placeholder={ar ? "مثال: صباح السبت" : "Ex. Samedi matin, mercredi après-midi"}
            className="mt-1.5 w-full rounded-xl border border-line bg-bg/50 px-4 py-2.5 text-sm focus:border-gold focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="text-sm font-medium text-ink">
          {ar ? "حدثنا قليلاً عنك" : "Quelques mots sur vous"}
        </label>
        <textarea
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="mt-1.5 w-full rounded-xl border border-line bg-bg/50 px-4 py-2.5 text-sm focus:border-gold focus:outline-none"
        />
      </div>

      {error && <p className="text-sm text-primary">{error}</p>}
      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center gap-2 rounded-full bg-forest px-6 py-3 text-sm font-semibold text-forest-fg transition hover:bg-forest-hover disabled:opacity-60"
      >
        <Send className="h-4 w-4" />
        <span>
          {submitting
            ? ar
              ? "جارٍ الإرسال..."
              : "Envoi..."
            : ar
              ? "إرسال طلب التطوع"
              : "Envoyer ma candidature"}
        </span>
      </button>
    </form>
  );
}
