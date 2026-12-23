import { getPublicSiteData } from "@/lib/storage";
import { getServerLocale } from "@/lib/server-locale";
import { tKey } from "@/lib/i18n";
import { SiteShell } from "@/components/public/SiteShell";
import { SponsorClient } from "@/components/public/SponsorClient";

export const dynamic = "force-dynamic";

export default async function ParrainagePage() {
  const [data, locale] = await Promise.all([getPublicSiteData(), getServerLocale()]);
  const tx = (key: string, fallback = "") => tKey(data.texts, key, locale, fallback);

  return (
    <SiteShell data={data} locale={locale}>
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              {tx("parrainage_eyebrow")}
            </p>
            <h1 className="mt-2 font-display text-4xl font-medium tracking-tight text-ink sm:text-5xl">
              {tx("parrainage_title")}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
              {tx("parrainage_intro")}
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-line bg-surface p-1.5 shadow-sm">
              <img
                src="/photos/classe.jpg"
                alt="Atelier scolaire, enfants et enseignante autour de cahiers."
                className="aspect-[4/3] w-full rounded-2xl object-cover"
              />
            </div>
          </div>
        </div>

        <div className="mt-14">
          <h2 className="mb-5 font-display text-3xl font-medium text-ink">
            {tx("parrainage_list_title")}
          </h2>
          <SponsorClient
            childrenList={data.children}
            locale={locale}
            privacyNote={tx("parrainage_privacy_note")}
          />
        </div>
      </section>
    </SiteShell>
  );
}
