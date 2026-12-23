"use client";

import { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import type { Locale } from "@/lib/types";

export function ContactForm({ locale }: { locale: Locale }) {
  const ar = locale === "ar";
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [refCode, setRefCode] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "contact",
          name,
          phone,
          email,
          subject,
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
          {ar ? "وصلتنا رسالتكم" : "Votre message est bien arrivé"}
        </h3>
        <p className="mt-2 text-sm text-muted">
          {ar ? "المرجع : " : "Référence : "}
          <strong className="font-mono text-ink">{refCode}</strong>
        </p>
        <p className="mt-2 text-xs text-muted">
          {ar
            ? "سيرد عليكم أحد أعضاء الفريق في أقرب وقت."
            : "Un membre de l’équipe vous répondra dans la journée."}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="card-warm space-y-5 p-6 sm:p-8">
      <h2 className="font-display text-2xl font-medium text-ink">
        {ar ? "أرسل لنا رسالة" : "Écrire un message"}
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
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="text-sm font-medium text-ink">
            {ar ? "البريد الإلكتروني" : "Email"}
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
          <label className="text-sm font-medium text-ink">
            {ar ? "الموضوع" : "Objet"}
          </label>
          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder={ar ? "مثال: تسجيل في حلقة القرآن" : "Ex. Inscription cercle de Coran"}
            className="mt-1.5 w-full rounded-xl border border-line bg-bg/50 px-4 py-2.5 text-sm focus:border-gold focus:outline-none"
          />
        </div>
      </div>
      <div>
        <label className="text-sm font-medium text-ink">
          {ar ? "الرسالة *" : "Message *"}
        </label>
        <textarea
          required
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="mt-1.5 w-full rounded-xl border border-line bg-bg/50 px-4 py-2.5 text-sm focus:border-gold focus:outline-none"
        />
      </div>
      {error && <p className="text-sm text-primary">{error}</p>}
      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-fg transition hover:bg-primary-hover disabled:opacity-60"
      >
        <Send className="h-4 w-4" />
        <span>
          {submitting
            ? ar
              ? "جارٍ الإرسال..."
              : "Envoi..."
            : ar
              ? "إرسال الرسالة"
              : "Envoyer le message"}
        </span>
      </button>
    </form>
  );
}
