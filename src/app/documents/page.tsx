import Link from "next/link";
import { FileSpreadsheet, FolderOpen, Lock, CheckCircle2, RefreshCw } from "lucide-react";
import { getPublicSiteData } from "@/lib/storage";
import { getServerLocale } from "@/lib/server-locale";
import { formatDateTime, tKey } from "@/lib/i18n";
import { SiteShell } from "@/components/public/SiteShell";

export const dynamic = "force-dynamic";

export default async function DocumentsPage() {
  const [data, locale] = await Promise.all([getPublicSiteData(), getServerLocale()]);
  const ar = locale === "ar";
  const tx = (key: string, fallback = "") => tKey(data.texts, key, locale, fallback);
  const firstTeam = data.team[0];

  const sheetUrl = data.sheets.spreadsheetId
    ? `https://docs.google.com/spreadsheets/d/${data.sheets.spreadsheetId}/edit`
    : "";
  const driveUrl = data.sheets.driveFolderId
    ? `https://drive.google.com/drive/folders/${data.sheets.driveFolderId}`
    : "";

  return (
    <SiteShell data={data} locale={locale}>
      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:py-16">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          {tx("docs_eyebrow")}
        </p>
        <h1 className="mt-2 font-display text-4xl font-medium tracking-tight text-ink sm:text-5xl">
          {tx("docs_title")}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
          {tx("docs_intro")}
        </p>

        <div className="mt-10 grid gap-5 sm:grid-cols-3">
          <div className="card-warm p-5">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted">
              {ar ? "النصوص المدارة" : "Textes bilingues"}
            </div>
            <div className="mt-2 font-display text-3xl font-semibold text-forest">
              {data.textsCount}
            </div>
            <div className="mt-1 text-xs text-muted">FR / AR</div>
          </div>
          <div className="card-warm p-5">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted">
              {ar ? "آخر قراءة / مزامنة" : "Dernière synchro"}
            </div>
            <div className="mt-2 text-sm font-semibold text-ink">
              {formatDateTime(data.sheets.lastSyncAt, locale)}
            </div>
            <div className="mt-1 inline-flex items-center gap-1 text-xs text-forest">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {ar ? "متصل وجاهز" : "Synchronisable"}
            </div>
          </div>
          <div className="card-warm p-5">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted">
              {ar ? "العضو 1 في الفريق" : "Équipe 1"}
            </div>
            <div className="mt-2 font-display text-xl font-semibold text-ink">
              {firstTeam ? `${firstTeam.name.fr} · ${firstTeam.name.ar}` : "—"}
            </div>
            <div className="mt-1 text-xs text-muted">
              {data.sheets.tabName}
            </div>
          </div>
        </div>

        <div className="card-warm mt-8 p-6 sm:p-8">
          <div className="flex items-start gap-3">
            <RefreshCw className="mt-1 h-5 w-5 shrink-0 text-gold" />
            <div className="text-sm leading-relaxed text-muted">
              <p className="font-medium text-ink">
                {ar
                  ? "إدارة مزدوجة: لوحة التحكم الآمنة + Google Sheets"
                  : "Double gestion : espace d’administration sécurisé + Google Sheets"}
              </p>
              <p className="mt-2">
                {ar
                  ? "يمكن للمشرفين تعديل وإضافة وحذف جميع المحتويات مباشرة من صفحة الإدارة (/admin)، مع إمكانية الاستيراد والتصدير مع جدول « Textes du site »."
                  : "Les administrateurs et éditeurs peuvent désormais modifier, ajouter ou retirer l’ensemble des contenus (textes FR/AR, actions, actualités, équipe, témoignages, enfants parrainés, transparence, partenaires et médias) depuis /admin, tout en conservant la liaison bidirectionnelle avec la feuille Google Sheets « Textes du site »."}
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-forest-fg transition hover:bg-forest-hover"
            >
              <Lock className="h-4 w-4" />
              <span>{ar ? "الدخول إلى لوحة الإدارة" : "Ouvrir l’administration"}</span>
            </Link>
            {sheetUrl && (
              <a
                href={sheetUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-line bg-bg px-5 py-2.5 text-sm font-semibold text-ink transition hover:border-gold"
              >
                <FileSpreadsheet className="h-4 w-4 text-forest" />
                <span>{ar ? "تعديل النصوص في Sheets" : "Modifier dans Google Sheets"}</span>
              </a>
            )}
            {driveUrl && (
              <a
                href={driveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-line bg-bg px-5 py-2.5 text-sm font-semibold text-ink transition hover:border-gold"
              >
                <FolderOpen className="h-4 w-4 text-gold" />
                <span>{ar ? "فتح مجلد Drive" : "Ouvrir le dossier Drive"}</span>
              </a>
            )}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
