import Link from "next/link";
import { ArrowRight, ArrowLeft, HeartHandshake, MapPin, Quote } from "lucide-react";
import { getPublicSiteData } from "@/lib/storage";
import { getServerLocale } from "@/lib/server-locale";
import { formatDate, pick, sanitizeImageSrc, tKey } from "@/lib/i18n";
import { SiteShell } from "@/components/public/SiteShell";
import { TransparencyWidget } from "@/components/public/TransparencyWidget";
import { QuickDonationBand } from "@/components/public/QuickDonationBand";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [data, locale] = await Promise.all([getPublicSiteData(), getServerLocale()]);
  const ar = locale === "ar";
  const tx = (key: string, fallback = "") => tKey(data.texts, key, locale, fallback);
  const Arrow = ar ? ArrowLeft : ArrowRight;

  const featuredTestimonial =
    data.testimonials.find((t) => t.featured) ?? data.testimonials[0];
  const otherTestimonials = data.testimonials.filter((t) => t.id !== featuredTestimonial?.id);

  const featuredNews = data.news.find((n) => n.featured) ?? data.news[0];
  const otherNews = data.news.filter((n) => n.id !== featuredNews?.id).slice(0, 4);

  return (
    <SiteShell data={data} locale={locale}>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-line/70">
        <div className="mx-auto max-w-6xl px-4 pb-12 pt-10 sm:px-6 sm:pt-14 lg:pb-16">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-gold/35 bg-gold-soft/55 px-3.5 py-1.5 text-xs font-medium text-forest">
                <MapPin className="h-3.5 w-3.5 text-gold" />
                <span>{tx("hero_eyebrow")}</span>
              </div>
              <h1 className="mt-5 font-display text-4xl font-medium leading-[1.1] tracking-tight text-ink sm:text-5xl lg:text-[3.6rem]">
                {tx("hero_title")}
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
                {tx("hero_text")}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/don"
                  className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-primary-fg shadow-sm transition hover:bg-primary-hover"
                >
                  <HeartHandshake className="h-4 w-4" />
                  <span>{tx("hero_cta_primary", "Faire un don")}</span>
                </Link>
                <Link
                  href="/actions"
                  className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-6 py-3.5 text-sm font-semibold text-ink transition hover:border-gold hover:bg-gold-soft/35"
                >
                  <span>{tx("hero_cta_secondary", "Voir nos actions")}</span>
                  <Arrow className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-[2rem] border border-line bg-surface p-2 shadow-xl shadow-forest/8">
                <div className="aspect-[16/10] overflow-hidden rounded-[1.5rem]">
                  <img
                    src="/photos/hero.jpg"
                    alt={tx("hero_image_alt")}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Metrics Strip */}
          {data.metrics.length > 0 && (
            <div className="mt-12 grid grid-cols-2 gap-4 rounded-3xl border border-line bg-surface p-6 shadow-xs sm:grid-cols-4 sm:gap-6 sm:p-8">
              {data.metrics.map((metric) => (
                <div key={metric.id} className="text-center sm:text-start">
                  <div className="font-display text-3xl font-semibold tracking-tight text-forest sm:text-4xl">
                    {metric.value}
                  </div>
                  <div className="mt-1 text-xs font-medium text-muted sm:text-sm">
                    {pick(metric.label, locale)}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Team Strip */}
          {data.team.length > 0 && (
            <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-line/80 bg-surface/60 px-5 py-4">
              <span className="text-xs font-semibold uppercase tracking-widest text-gold me-2">
                {tx("team_strip_label", "L'équipe")}
              </span>
              <div className="flex flex-wrap gap-2.5">
                {data.team.map((member) => (
                  <Link
                    key={member.id}
                    href="/a-propos#equipe"
                    className="inline-flex items-center gap-2 rounded-full border border-line bg-bg/70 px-3.5 py-1.5 text-xs transition hover:border-gold hover:bg-surface"
                  >
                    <span className="h-2 w-2 rounded-full bg-forest" />
                    <span className="font-semibold text-ink">{pick(member.name, locale)}</span>
                    <span className="text-muted">· {pick(member.role, locale)}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Four Pillars */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            {tx("pillars_eyebrow")}
          </p>
          <h2 className="mt-2 font-display text-3xl font-medium tracking-tight text-ink sm:text-4xl">
            {tx("pillars_title")}
          </h2>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {data.pillars.map((pillar) => (
            <div
              key={pillar.id}
              className="card-warm card-warm-hover flex flex-col justify-between p-6"
            >
              <div>
                <span className="font-display text-3xl font-semibold text-gold/80">
                  {pillar.number}
                </span>
                <h3 className="mt-4 font-display text-2xl font-medium text-ink">
                  {pick(pillar.title, locale)}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  {pick(pillar.description, locale)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Qui nous sommes */}
      <section className="border-y border-line bg-surface/65 py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-[1.75rem] border border-line bg-bg shadow-md">
                <img
                  src="/photos/visite.jpg"
                  alt={
                    ar
                      ? "مقابلة منزلية بين أم ومساعدة اجتماعية."
                      : "Entretien à domicile entre une mère de famille et une travailleuse sociale."
                  }
                  className="aspect-[3/4] w-full object-cover"
                />
              </div>
            </div>
            <div className="lg:col-span-7 lg:ps-6">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                {tx("about_eyebrow")}
              </p>
              <h2 className="mt-2 font-display text-3xl font-medium tracking-tight text-ink sm:text-4xl">
                {tx("about_home_title")}
              </h2>
              <p className="mt-5 text-base leading-relaxed text-muted">
                {tx("about_home_p1")}
              </p>
              <p className="mt-4 text-base leading-relaxed text-muted">
                {tx("about_home_p2")}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/a-propos"
                  className="inline-flex items-center gap-2 rounded-full bg-forest px-6 py-3 text-sm font-semibold text-forest-fg transition hover:bg-forest-hover"
                >
                  <span>{tx("about_home_cta", "Lire notre histoire")}</span>
                  <Arrow className="h-4 w-4" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-6 py-3 text-sm font-semibold text-ink transition hover:border-gold"
                >
                  {tx("nav_contact", "Contact")}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Nos Actions */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              {tx("actions_eyebrow")}
            </p>
            <h2 className="mt-2 font-display text-3xl font-medium tracking-tight text-ink sm:text-4xl">
              {tx("actions_title")}
            </h2>
          </div>
          <Link
            href="/actions"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:text-primary transition"
          >
            <span>{tx("actions_all_cta", "Toutes les actions")}</span>
            <Arrow className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {data.actions.slice(0, 6).map((action) => (
            <Link
              key={action.id}
              href={`/actions/${action.slug}`}
              className="card-warm card-warm-hover group flex flex-col overflow-hidden"
            >
              <div className="aspect-[4/3] overflow-hidden bg-bg">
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
                  <h3 className="mt-3 font-display text-2xl font-medium text-ink group-hover:text-primary transition">
                    {pick(action.title, locale)}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {pick(action.summary, locale)}
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                  {tx("actions_detail_cta", "Voir le détail")}
                  <Arrow className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Transparency with Interactive Donut + Simulator */}
      <section className="border-y border-line bg-surface py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                {tx("transparency_eyebrow")}
              </p>
              <h2 className="mt-2 font-display text-3xl font-medium tracking-tight text-ink sm:text-4xl">
                {tx("transparency_title")}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-muted">
                {tx("transparency_text")}
              </p>
            </div>
            <Link
              href="/actualites/rapport-2025"
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-bg px-5 py-2.5 text-sm font-semibold text-ink transition hover:border-gold"
            >
              <span>{tx("transparency_cta", "Lire le rapport 2025")}</span>
              <Arrow className="h-4 w-4" />
            </Link>
          </div>

          <TransparencyWidget
            slices={data.transparency}
            locale={locale}
            simulatorTitle={tx("transparency_simulator_title")}
          />
        </div>
      </section>

      {/* Testimonials */}
      {data.testimonials.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              {tx("testimonials_eyebrow")}
            </p>
            <h2 className="mt-2 font-display text-3xl font-medium tracking-tight text-ink sm:text-4xl">
              {tx("testimonials_title")}
            </h2>
          </div>

          {featuredTestimonial && (
            <div className="mt-10 grid gap-6 lg:grid-cols-12">
              <div className="card-warm flex flex-col gap-6 p-7 sm:flex-row sm:items-center lg:col-span-7">
                <img
                  src={sanitizeImageSrc(featuredTestimonial.image)}
                  alt={featuredTestimonial.author}
                  className="h-28 w-28 shrink-0 rounded-2xl object-cover border border-line sm:h-36 sm:w-36"
                />
                <div>
                  <Quote className="h-6 w-6 text-gold" />
                  <blockquote className="mt-3 font-display text-xl italic leading-relaxed text-ink sm:text-2xl">
                    « {pick(featuredTestimonial.quote, locale)} »
                  </blockquote>
                  <div className="mt-4 text-sm">
                    <span className="font-semibold text-ink" dir="ltr">
                      {featuredTestimonial.author}
                    </span>
                    <span className="text-muted">
                      {" "}
                      — {pick(featuredTestimonial.role, locale)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-4 lg:col-span-5">
                {otherTestimonials.slice(0, 3).map((item) => (
                  <div key={item.id} className="card-warm p-5">
                    <p className="text-sm leading-relaxed text-ink/90">
                      « {pick(item.quote, locale)} »
                    </p>
                    <div className="mt-3.5 flex items-center gap-3">
                      <img
                        src={sanitizeImageSrc(item.image)}
                        alt={item.author}
                        className="h-9 w-9 rounded-full object-cover border border-line"
                      />
                      <div className="text-xs leading-tight">
                        <div className="font-semibold text-ink" dir="ltr">
                          {item.author}
                        </div>
                        <div className="text-muted">{pick(item.role, locale)}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Actualités */}
      {data.news.length > 0 && (
        <section className="border-t border-line bg-surface/55 py-16 lg:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                  {tx("news_eyebrow")}
                </p>
                <h2 className="mt-2 font-display text-3xl font-medium tracking-tight text-ink sm:text-4xl">
                  {tx("news_title")}
                </h2>
              </div>
              <Link
                href="/actualites"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:text-primary transition"
              >
                <span>{tx("news_all_cta", "Toutes les actualités")}</span>
                <Arrow className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-10 grid gap-6 lg:grid-cols-12">
              {featuredNews && (
                <Link
                  href={`/actualites/${featuredNews.slug}`}
                  className="card-warm card-warm-hover group overflow-hidden lg:col-span-7"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-bg">
                    <img
                      src={sanitizeImageSrc(featuredNews.image)}
                      alt={pick(featuredNews.imageAlt, locale)}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-6 sm:p-8">
                    <div className="text-xs font-medium text-muted">
                      <span className="font-semibold text-primary">
                        {pick(featuredNews.category, locale)}
                      </span>{" "}
                      · {formatDate(featuredNews.date, locale)}
                    </div>
                    <h3 className="mt-2 font-display text-2xl font-semibold text-ink group-hover:text-primary transition sm:text-3xl">
                      {pick(featuredNews.title, locale)}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
                      {pick(featuredNews.excerpt, locale)}
                    </p>
                  </div>
                </Link>
              )}

              <div className="flex flex-col gap-3.5 lg:col-span-5">
                {otherNews.map((item) => (
                  <Link
                    key={item.id}
                    href={`/actualites/${item.slug}`}
                    className="card-warm card-warm-hover group flex gap-4 p-4"
                  >
                    <img
                      src={sanitizeImageSrc(item.image)}
                      alt={pick(item.imageAlt, locale)}
                      className="h-20 w-24 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0">
                      <div className="text-[11px] font-medium text-muted">
                        <span className="font-semibold text-primary">
                          {pick(item.category, locale)}
                        </span>{" "}
                        · {formatDate(item.date, locale)}
                      </div>
                      <h3 className="mt-1 line-clamp-2 font-display text-lg font-medium leading-snug text-ink group-hover:text-primary transition">
                        {pick(item.title, locale)}
                      </h3>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Quick Donation Band */}
      <QuickDonationBand
        tiers={data.donationTiers}
        locale={locale}
        eyebrow={tx("support_eyebrow")}
        title={tx("support_title")}
        otherLabel={tx("support_other_amount", "Autre montant")}
      />

      {/* Partners */}
      {data.partners.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pb-6 sm:px-6">
          <p className="text-center text-xs font-semibold uppercase tracking-[0.18em] text-muted">
            {tx("partners_label")}
          </p>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {data.partners.map((partner) => (
              <div
                key={partner.id}
                className="flex flex-col items-center justify-center rounded-2xl border border-line/80 bg-surface/70 px-4 py-4 text-center"
              >
                <span className="font-display text-sm font-medium text-ink">
                  {pick(partner.name, locale)}
                </span>
                <span className="mt-0.5 text-[11px] text-muted">
                  {pick(partner.type, locale)}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </SiteShell>
  );
}
