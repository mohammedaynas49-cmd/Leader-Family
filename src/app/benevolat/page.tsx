import { BookOpen, Package, LifeBuoy, GraduationCap } from "lucide-react";
import { getPublicSiteData } from "@/lib/storage";
import { getServerLocale } from "@/lib/server-locale";
import { tKey } from "@/lib/i18n";
import { SiteShell } from "@/components/public/SiteShell";
import { VolunteerForm } from "@/components/public/VolunteerForm";

export const dynamic = "force-dynamic";

export default async function BenevolatPage() {
  const [data, locale] = await Promise.all([getPublicSiteData(), getServerLocale()]);
  const ar = locale === "ar";
  const tx = (key: string, fallback = "") => tKey(data.texts, key, locale, fallback);

  const missions = [
    {
      icon: Package,
      title: ar ? "توزيع القفف" : "Distribution de paniers",
      desc: ar
        ? "تحضير وتوزيع القفف الغذائية صباحاً باحترام وهدوء."
        : "Préparer et remettre les paniers le matin avec les épiceries du quartier.",
    },
    {
      icon: GraduationCap,
      title: ar ? "الدعم المدرسي" : "Soutien scolaire",
      desc: ar
        ? "مساعدة الأطفال في الواجبات يوم الأربعاء من 16:30 إلى 18:00."
        : "Aider aux devoirs le mercredi de 16 h 30 à 18 h dans nos salles partenaires.",
    },
    {
      icon: LifeBuoy,
      title: ar ? "خلية الطوارئ" : "Cellule urgence",
      desc: ar
        ? "تجهيز حقائب الإغاثة والتنقل عند الكوارث الطبيعية."
        : "Préparer les kits 72 h et intervenir rapidement après un sinistre.",
    },
    {
      icon: BookOpen,
      title: ar ? "حلقات تحفيظ القرآن" : "Cercles de Coran",
      desc: ar
        ? "تأطير الصغار يوم السبت أو الشباب يوم الأحد (يشترط حفظ جزء معتبر)."
        : "Encadrer les petits le samedi ou les jeunes le dimanche dans un cadre serein.",
    },
  ];

  return (
    <SiteShell data={data} locale={locale}>
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              {tx("benevolat_eyebrow")}
            </p>
            <h1 className="mt-2 font-display text-4xl font-medium tracking-tight text-ink sm:text-5xl">
              {tx("benevolat_title")}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
              {tx("benevolat_intro")}
            </p>
          </div>
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-3xl border border-line bg-surface p-2 shadow-sm">
              <img
                src="/photos/equipe.jpg"
                alt="Groupe de bénévoles devant le local."
                className="aspect-[16/10] w-full rounded-2xl object-cover"
              />
            </div>
          </div>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {missions.map((m) => (
            <div key={m.title} className="card-warm p-5">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gold-soft/75 text-forest">
                <m.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-display text-xl font-medium text-ink">{m.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{m.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 max-w-3xl">
          <VolunteerForm locale={locale} />
        </div>
      </section>
    </SiteShell>
  );
}
