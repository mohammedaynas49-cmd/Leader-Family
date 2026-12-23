import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { getPublicSiteData } from "@/lib/storage";
import { getServerLocale } from "@/lib/server-locale";
import {
  estimateReadingMinutes,
  formatDate,
  pick,
  sanitizeImageSrc,
  tKey,
} from "@/lib/i18n";
import { SiteShell } from "@/components/public/SiteShell";
import { CopyLinkButton } from "@/components/public/CopyLinkButton";

export const dynamic = "force-dynamic";

export default async function NewsDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [data, locale] = await Promise.all([getPublicSiteData(), getServerLocale()]);
  const ar = locale === "ar";
  const tx = (key: string, fallback = "") => tKey(data.texts, key, locale, fallback);
  const article = data.news.find((n) => n.slug === slug);
  if (!article) notFound();

  const BackIcon = ar ? ArrowRight : ArrowLeft;
  const related = data.news.filter((n) => n.id !== article.id).slice(0, 3);

  return (
    <SiteShell data={data} locale={locale}>
      <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:py-14">
        <Link
          href="/actualites"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink transition"
        >
          <BackIcon className="h-4 w-4" />
          <span>{tx("news_back_cta", "Toutes les actualités")}</span>
        </Link>

        <div className="mt-6 flex flex-wrap items-center gap-3 text-xs text-muted">
          <span className="rounded-full bg-gold-soft px-3 py-1 font-semibold text-forest">
            {pick(article.category, locale)}
          </span>
          <span>{formatDate(article.date, locale)}</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {estimateReadingMinutes(article.paragraphs, locale)} min
          </span>
        </div>

        <h1 className="mt-4 font-display text-3xl font-medium leading-tight tracking-tight text-ink sm:text-5xl">
          {pick(article.title, locale)}
        </h1>

        <p className="mt-4 text-lg leading-relaxed text-muted">
          {pick(article.excerpt, locale)}
        </p>

        <div className="mt-8 overflow-hidden rounded-3xl border border-line bg-surface p-2 shadow-sm">
          <img
            src={sanitizeImageSrc(article.image)}
            alt={pick(article.imageAlt, locale)}
            className="aspect-[16/10] w-full rounded-2xl object-cover"
          />
        </div>

        <div className="mt-10 space-y-5 text-base leading-[1.8] text-ink/90 sm:text-lg">
          {article.paragraphs.map((p, idx) => (
            <p key={idx}>{pick(p, locale)}</p>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
          <CopyLinkButton
            label={ar ? "نسخ رابط المقال" : "Copier le lien de l’article"}
            copiedLabel={ar ? "تم النسخ!" : "Lien copié !"}
          />
          <Link
            href="/don"
            className="rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-primary-fg hover:bg-primary-hover transition"
          >
            {tx("nav_donate", "Faire un don")}
          </Link>
        </div>

        {related.length > 0 && (
          <div className="mt-14 border-t border-line pt-10">
            <h2 className="font-display text-2xl font-medium text-ink">
              {ar ? "مقالات أخرى" : "À lire aussi"}
            </h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-3">
              {related.map((r) => (
                <Link
                  key={r.id}
                  href={`/actualites/${r.slug}`}
                  className="card-warm card-warm-hover p-4"
                >
                  <div className="text-[11px] font-semibold text-primary">
                    {pick(r.category, locale)}
                  </div>
                  <h3 className="mt-1 font-display text-lg font-medium leading-snug text-ink">
                    {pick(r.title, locale)}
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
