import { getPublicSiteData } from "@/lib/storage";
import { getServerLocale } from "@/lib/server-locale";
import { tKey } from "@/lib/i18n";
import { SiteShell } from "@/components/public/SiteShell";
import { DonationForm } from "@/components/public/DonationForm";

export const dynamic = "force-dynamic";

export default async function DonPage({
  searchParams,
}: {
  searchParams: Promise<{ montant?: string; cause?: string }>;
}) {
  const [sp, data, locale] = await Promise.all([
    searchParams,
    getPublicSiteData(),
    getServerLocale(),
  ]);
  const tx = (key: string, fallback = "") => tKey(data.texts, key, locale, fallback);

  const rawAmount = sp.montant?.replace(/[^0-9]/g, "") || "";
  const parsedAmount = rawAmount ? parseInt(rawAmount, 10) : undefined;

  return (
    <SiteShell data={data} locale={locale}>
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              {tx("don_eyebrow")}
            </p>
            <h1 className="mt-2 font-display text-4xl font-medium tracking-tight text-ink sm:text-5xl">
              {tx("don_title")}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
              {tx("don_intro")}
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-line bg-surface p-1.5 shadow-sm">
              <img
                src="/photos/paniers.jpg"
                alt="Paniers préparés pour les familles accompagnées."
                className="aspect-[16/9] w-full rounded-2xl object-cover"
              />
            </div>
          </div>
        </div>

        <div className="mt-10">
          <DonationForm
            tiers={data.donationTiers}
            actions={data.actions}
            transparency={data.transparency}
            locale={locale}
            initialAmount={parsedAmount}
            initialCause={sp.cause}
            noticeText={tx("don_notice")}
          />
        </div>
      </section>
    </SiteShell>
  );
}
