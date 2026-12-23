import { MapPin, Phone, Mail, Clock, AlertCircle, ExternalLink } from "lucide-react";
import { getPublicSiteData } from "@/lib/storage";
import { getServerLocale } from "@/lib/server-locale";
import { tKey } from "@/lib/i18n";
import { SiteShell } from "@/components/public/SiteShell";
import { ContactForm } from "@/components/public/ContactForm";

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const [data, locale] = await Promise.all([getPublicSiteData(), getServerLocale()]);
  const ar = locale === "ar";
  const tx = (key: string, fallback = "") => tKey(data.texts, key, locale, fallback);
  const phone = tx("contact_phone", "+212 5 22 48 19 30");
  const email = tx("contact_email", "bonjour@daralkarama.org");

  return (
    <SiteShell data={data} locale={locale}>
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            {tx("contact_eyebrow")}
          </p>
          <h1 className="mt-2 font-display text-4xl font-medium tracking-tight text-ink sm:text-5xl">
            {tx("contact_title")}
          </h1>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <div className="card-warm space-y-5 p-6">
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold-soft/75 text-forest">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-muted">
                    {ar ? "العنوان" : "Adresse"}
                  </div>
                  <div className="mt-1 text-sm font-medium text-ink">
                    {tx("contact_address_line1")}
                  </div>
                  <div className="text-sm text-muted">{tx("contact_address_line2")}</div>
                  <a
                    href="https://maps.google.com/?q=18+rue+Ibn+Khaldoun+Bourgogne+Casablanca"
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                  >
                    <span>{ar ? "فتح في الخريطة" : "Ouvrir sur Google Maps"}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5 border-t border-line/70 pt-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold-soft/75 text-forest">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-muted">
                    {ar ? "الهاتف" : "Téléphone"}
                  </div>
                  <a
                    href={`tel:${phone.replace(/\s+/g, "")}`}
                    dir="ltr"
                    className="mt-1 inline-block text-sm font-semibold text-ink hover:text-primary"
                  >
                    {phone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5 border-t border-line/70 pt-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold-soft/75 text-forest">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-muted">
                    {ar ? "البريد الإلكتروني" : "Email"}
                  </div>
                  <a
                    href={`mailto:${email}`}
                    dir="ltr"
                    className="mt-1 inline-block text-sm font-semibold text-ink hover:text-primary"
                  >
                    {email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5 border-t border-line/70 pt-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold-soft/75 text-forest">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-muted">
                    {ar ? "أوقات العمل" : "Horaires"}
                  </div>
                  <div className="mt-1 text-sm font-medium text-ink">
                    {tx("contact_hours")}
                  </div>
                  <div className="mt-1 text-xs font-medium text-forest">
                    {tx("contact_permanence")}
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-primary/20 bg-primary/6 p-6">
              <div className="flex items-center gap-2 font-display text-xl font-medium text-primary">
                <AlertCircle className="h-5 w-5 shrink-0" />
                <span>{tx("contact_urgent_title")}</span>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-ink/85">
                {tx("contact_urgent_text")}
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ContactForm locale={locale} />
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
