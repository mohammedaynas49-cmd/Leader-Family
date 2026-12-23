import Link from "next/link";
import { MapPin, HeartHandshake, Users } from "lucide-react";
import { getPublicSiteData } from "@/lib/storage";
import { getServerLocale } from "@/lib/server-locale";
import { pick, tKey } from "@/lib/i18n";
import { SiteShell } from "@/components/public/SiteShell";
import { TransparencyWidget } from "@/components/public/TransparencyWidget";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const [data, locale] = await Promise.all([getPublicSiteData(), getServerLocale()]);
  const tx = (key: string, fallback = "") => tKey(data.texts, key, locale, fallback);

  return (
    <SiteShell data={data} locale={locale}>
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            {tx("about_page_eyebrow")}
          </p>
          <h1 className="mt-2 font-display text-4xl font-medium tracking-tight text-ink sm:text-5xl">
            {tx("about_title")}
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-muted">{tx("about_intro")}</p>
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="space-y-5 text-base leading-relaxed text-ink/85 lg:col-span-7">
            <h2 className="font-display text-3xl font-medium text-ink">
              {tx("about_story_title")}
            </h2>
            <p>{tx("about_p1")}</p>
            <p>{tx("about_p2")}</p>
            <p className="rounded-2xl border border-gold/30 bg-gold-soft/45 p-5 text-sm leading-relaxed text-ink">
              {tx("about_p3")}
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-line bg-surface p-2 shadow-sm">
              <img
                src="/photos/equipe.jpg"
                alt="Équipe de bénévoles Dar Al Karama"
                className="aspect-[16/10] w-full rounded-2xl object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="border-y border-line bg-surface/65 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="font-display text-3xl font-medium text-ink">
            {tx("about_dates_title")}
          </h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.milestones.map((m) => (
              <li key={m.id} className="card-warm p-6">
                <span className="inline-block rounded-full bg-forest px-3.5 py-1 font-display text-sm font-semibold text-forest-fg">
                  {m.year}
                </span>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  {pick(m.description, locale)}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Team */}
      <section id="equipe" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="font-display text-3xl font-medium text-ink">
          {tx("about_team_title")}
        </h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {data.team.map((member) => (
            <div key={member.id} className="card-warm p-6">
              <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                {pick(member.role, locale)}
              </span>
              <h3 className="mt-1 font-display text-2xl font-medium text-ink">
                {pick(member.name, locale)}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                {pick(member.bio, locale)}
              </p>
            </div>
          ))}
        </div>
        <p className="mt-6 rounded-2xl border border-line bg-surface/70 px-5 py-4 text-sm text-muted">
          {tx("about_team_note")}
        </p>
      </section>

      {/* Transparency */}
      <section className="border-y border-line bg-surface py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-10 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              {tx("transparency_eyebrow")}
            </p>
            <h2 className="mt-2 font-display text-3xl font-medium text-ink">
              {tx("transparency_about_title")}
            </h2>
            <p className="mt-3 text-base text-muted">{tx("transparency_text")}</p>
          </div>
          <TransparencyWidget
            slices={data.transparency}
            locale={locale}
            simulatorTitle={tx("transparency_simulator_title")}
          />
        </div>
      </section>

      {/* Cities & CTAs */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="font-display text-3xl font-medium text-ink">
          {tx("about_cities_title")}
        </h2>
        <div className="mt-6 flex flex-wrap gap-3">
          {data.cities.map((c) => (
            <span
              key={c.id}
              className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-sm font-medium text-ink"
            >
              <MapPin className="h-4 w-4 text-gold" />
              {pick(c.name, locale)}
            </span>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap gap-3">
          <Link
            href="/don"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-fg hover:bg-primary-hover transition"
          >
            <HeartHandshake className="h-4 w-4" />
            {tx("nav_donate", "Faire un don")}
          </Link>
          <Link
            href="/benevolat"
            className="inline-flex items-center gap-2 rounded-full bg-forest px-6 py-3 text-sm font-semibold text-forest-fg hover:bg-forest-hover transition"
          >
            <Users className="h-4 w-4" />
            {locale === "ar" ? "كن متطوعاً" : "Devenir bénévole"}
          </Link>
        </div>
      </section>
    </SiteShell>
  );
}
