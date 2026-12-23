import { getPublicSiteData } from "@/lib/storage";
import { getServerLocale } from "@/lib/server-locale";
import { tKey } from "@/lib/i18n";
import { SiteShell } from "@/components/public/SiteShell";
import { ActionsExplorer } from "@/components/public/ActionsExplorer";

export const dynamic = "force-dynamic";

export default async function ActionsPage() {
  const [data, locale] = await Promise.all([getPublicSiteData(), getServerLocale()]);
  const tx = (key: string, fallback = "") => tKey(data.texts, key, locale, fallback);

  return (
    <SiteShell data={data} locale={locale}>
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            {tx("actions_eyebrow")}
          </p>
          <h1 className="mt-2 font-display text-4xl font-medium tracking-tight text-ink sm:text-5xl">
            {tx("actions_page_title")}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
            {tx("actions_page_intro")}
          </p>
        </div>

        <div className="mt-10">
          <ActionsExplorer
            actions={data.actions}
            locale={locale}
            detailCta={tx("actions_detail_cta", "Voir le détail")}
          />
        </div>
      </section>
    </SiteShell>
  );
}
