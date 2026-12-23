import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, HeartHandshake, Users } from "lucide-react";
import { getPublicSiteData } from "@/lib/storage";
import { getServerLocale } from "@/lib/server-locale";
import { formatMad, pick, sanitizeImageSrc, tKey } from "@/lib/i18n";
import { SiteShell } from "@/components/public/SiteShell";

export const dynamic = "force-dynamic";

export default async function ActionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [data, locale] = await Promise.all([getPublicSiteData(), getServerLocale()]);
  const ar = locale === "ar";
  const tx = (key: string, fallback = "") => tKey(data.texts, key, locale, fallback);
  const action = data.actions.find((a) => a.slug === slug);
  if (!action) notFound();

  const BackIcon = ar ? ArrowRight : ArrowLeft;
  const others = data.actions.filter((a) => a.id !== action.id).slice(0, 3);

  return (
    <SiteShell data={data} locale={locale}>
      <article className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:py-14">
        <Link
          href="/actions"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink transition"
        >
          <BackIcon className="h-4 w-4" />
          <span>{tx("actions_all_cta", "Toutes les actions")}</span>
        </Link>

        <div className="mt-6">
          <span className="inline-block rounded-full bg-gold-soft px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-forest">
            {pick(action.category, locale)}
          </span>
          <h1 className="mt-3 font-display text-4xl font-medium tracking-tight text-ink sm:text-5xl">
            {pick(action.title, locale)}
          </h1>
          <p className="mt-5 max-w-3xl text-lg leading-relaxed text-muted">
            {pick(action.intro, locale)}
          </p>
        </div>

        <div className="mt-8 overflow-hidden rounded-3xl border border-line bg-surface p-2 shadow-sm">
          <img
            src={sanitizeImageSrc(action.image)}
            alt={pick(action.imageAlt, locale)}
            className="aspect-[16/9] w-full rounded-2xl object-cover"
          />
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <h2 className="font-display text-3xl font-medium text-ink">
              {tx("actions_practice_title", "En pratique")}
            </h2>
            <ul className="space-y-3.5">
              {action.bullets.map((b, idx) => (
                <li
                  key={idx}
                  className="card-warm flex items-start gap-3 p-4 text-sm leading-relaxed text-ink/90 sm:text-base"
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-forest" />
                  <span>{pick(b, locale)}</span>
                </li>
              ))}
            </ul>

            {pick(action.story, locale) && (
              <blockquote className="rounded-2xl border-s-4 border-gold bg-gold-soft/45 p-6 font-display text-lg italic leading-relaxed text-ink">
                {pick(action.story, locale)}
              </blockquote>
            )}
          </div>

          <aside className="space-y-4 lg:col-span-4">
            <div className="card-warm p-6">
              {action.monthlyGoalMad ? (
                <div className="mb-5 border-b border-line pb-4">
                  <div className="text-xs uppercase tracking-wider text-muted">
                    {ar ? "الاحتياج الشهري التقديري" : "Budget mensuel indicatif"}
                  </div>
                  <div className="mt-1 font-display text-3xl font-semibold text-forest">
                    {formatMad(action.monthlyGoalMad, locale)}
                  </div>
                </div>
              ) : null}
              <h3 className="font-display text-xl font-medium text-ink">
                {ar ? "ساهم في هذا البرنامج" : "Soutenir cette action"}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-muted">
                {ar
                  ? "يمكنكم دعم هذا البرنامج بتبرع مخصص أو بالتطوع بوقتكم."
                  : "Affectez votre intention de don à ce pôle ou rejoignez les bénévoles sur le terrain."}
              </p>
              <div className="mt-5 flex flex-col gap-2.5">
                <Link
                  href={`/don?cause=${action.slug}`}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-fg hover:bg-primary-hover transition"
                >
                  <HeartHandshake className="h-4 w-4" />
                  {tx("nav_donate", "Faire un don")}
                </Link>
                <Link
                  href="/benevolat"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-line bg-bg px-5 py-3 text-sm font-semibold text-ink hover:border-gold transition"
                >
                  <Users className="h-4 w-4" />
                  {tx("nav_volunteer", "Bénévolat")}
                </Link>
              </div>
            </div>
          </aside>
        </div>

        {others.length > 0 && (
          <div className="mt-16 border-t border-line pt-12">
            <h2 className="font-display text-2xl font-medium text-ink">
              {ar ? "برامج أخرى" : "Autres actions"}
            </h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-3">
              {others.map((o) => (
                <Link
                  key={o.id}
                  href={`/actions/${o.slug}`}
                  className="card-warm card-warm-hover p-5"
                >
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                    {pick(o.category, locale)}
                  </span>
                  <h3 className="mt-1 font-display text-xl font-medium text-ink">
                    {pick(o.title, locale)}
                  </h3>
                </Link>
              ))}
            </div>
          </div>
        )}
      </article>
    </SiteShell>
  );
}
