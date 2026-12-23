"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Phone,
  Menu,
  X,
  Lock,
  Globe,
  MapPin,
  Mail,
  Clock,
  HeartHandshake,
} from "lucide-react";
import type { Locale, PublicSiteData } from "@/lib/types";
import { tKey } from "@/lib/i18n";
import { LogoMark } from "./LogoMark";

function getCookieValue(name: string): string | undefined {
  if (typeof document === "undefined") return undefined;
  return document.cookie
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${name}=`))
    ?.slice(name.length + 1);
}

function useLangQueryFallback(locale: Locale): Locale | null {
  const [langParam, setLangParam] = useState<Locale | null>(null);
  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get("lang");
    if (p === "ar" || p === "fr") {
      setLangParam(p);
      return;
    }
    const cookieVal = getCookieValue("dak_locale");
    setLangParam(locale === "ar" && cookieVal !== "ar" ? "ar" : null);
  }, [locale]);
  return langParam;
}

function appendLangParam(href: string, lang: Locale | null): string {
  if (!lang || !href.startsWith("/") || href.startsWith("/admin") || href.startsWith("/api")) {
    return href;
  }
  const [base, hash] = href.split("#");
  const sep = base.includes("?") ? "&" : "?";
  if (/[?&]lang=(ar|fr)(?:&|$)/.test(base)) return href;
  return `${base}${sep}lang=${lang}${hash ? `#${hash}` : ""}`;
}

/**
 * Capture-phase link preserver: ensures every internal link across page bodies
 * (hero CTAs, action cards, news cards, buttons, breadcrumbs, footer) keeps
 * Arabic (`?lang=ar`) even inside preview iframes that block all cookies.
 */
function LocaleLinkPreserver({ locale }: { locale: Locale }) {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const target = e.target as Element | null;
      const anchor = target?.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.hasAttribute("download") || (anchor.target && anchor.target !== "_self")) return;

      const rawHref = anchor.getAttribute("href") || "";
      if (
        !rawHref ||
        rawHref.startsWith("#") ||
        rawHref.startsWith("mailto:") ||
        rawHref.startsWith("tel:")
      ) {
        return;
      }

      const urlParam = new URLSearchParams(window.location.search).get("lang");
      const activeFallback: Locale | null =
        urlParam === "ar" || urlParam === "fr"
          ? urlParam
          : locale === "ar" && getCookieValue("dak_locale") !== "ar"
            ? "ar"
            : null;

      if (!activeFallback) return;

      let resolved: URL;
      try {
        resolved = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }
      if (resolved.origin !== window.location.origin) return;
      if (
        resolved.pathname.startsWith("/admin") ||
        resolved.pathname.startsWith("/api") ||
        resolved.pathname.startsWith("/_next") ||
        resolved.pathname.startsWith("/photos")
      ) {
        return;
      }
      if (resolved.searchParams.get("lang") === activeFallback) return;

      resolved.searchParams.set("lang", activeFallback);
      e.preventDefault();
      window.location.assign(resolved.pathname + resolved.search + resolved.hash);
    };

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [locale]);

  return null;
}

interface SiteShellProps {
  data: PublicSiteData;
  locale: Locale;
  children: React.ReactNode;
}

export function SiteHeader({ data, locale }: { data: PublicSiteData; locale: Locale }) {
  const pathname = usePathname();
  const langFallback = useLangQueryFallback(locale);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const withLang = (href: string) => appendLangParam(href, langFallback);
  const tx = (key: string, fallback = "") => tKey(data.texts, key, locale, fallback);
  const phone = tx("contact_phone", "+212 5 22 48 19 30");
  const phoneHref = `tel:${phone.replace(/\s+/g, "")}`;

  const navItems = [
    { href: "/a-propos", label: tx("nav_about", "L'association") },
    { href: "/actions", label: tx("nav_actions", "Nos actions") },
    { href: "/actualites", label: tx("nav_news", "Actualités") },
    { href: "/parrainage", label: tx("nav_sponsor", "Parrainage") },
    { href: "/benevolat", label: tx("nav_volunteer", "Bénévolat") },
    { href: "/contact", label: tx("nav_contact", "Contact") },
  ];

  const handleToggleLocale = () => {
    const nextLocale: Locale = locale === "fr" ? "ar" : "fr";
    startTransition(async () => {
      try {
        await fetch("/api/locale", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ locale: nextLocale }),
        });
      } catch {
        // Fallback below handles navigation with ?lang=
      }
      document.documentElement.lang = nextLocale;
      document.documentElement.dir = nextLocale === "ar" ? "rtl" : "ltr";

      const cookieValue = getCookieValue("dak_locale");

      const url = new URL(window.location.href);
      if (cookieValue === nextLocale) {
        url.searchParams.delete("lang");
      } else if (nextLocale === "ar") {
        url.searchParams.set("lang", "ar");
      } else if (cookieValue === "ar") {
        url.searchParams.set("lang", "fr");
      } else {
        url.searchParams.delete("lang");
      }
      window.location.assign(url.pathname + url.search + url.hash);
    });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/92 backdrop-blur-md">
      {/* Top announcement strip */}
      <div className="bg-forest text-forest-fg">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2 text-xs sm:px-6">
          <div className="flex items-center gap-3 overflow-hidden">
            <span className="hidden shrink-0 rounded-full bg-forest-fg/12 px-2.5 py-0.5 font-medium text-gold-soft sm:inline-flex">
              {tx("topbar_badge", "Permanence sociale · mardi matin")}
            </span>
            <span className="truncate text-forest-fg/85">
              {tx("topbar_schedule", "Casablanca · permanence sociale le mardi matin")}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-4">
            <a
              href={phoneHref}
              dir="ltr"
              className="inline-flex items-center gap-1.5 font-medium text-forest-fg/95 transition hover:text-gold-soft"
            >
              <Phone className="h-3.5 w-3.5 text-gold-soft" />
              <span>{phone}</span>
            </a>
            <Link
              href="/admin"
              className="hidden items-center gap-1 rounded-full border border-forest-fg/20 px-2.5 py-0.5 text-[11px] font-medium text-forest-fg/90 transition hover:border-gold-soft/70 hover:bg-forest-fg/10 sm:inline-flex"
            >
              <Lock className="h-3 w-3" />
              <span>{tx("nav_admin", "Administration")}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <Link
          href={withLang("/")}
          className="group flex shrink-0 items-center gap-2.5 focus:outline-none"
          onClick={() => setMenuOpen(false)}
        >
          <LogoMark className="h-9 w-9 shrink-0 transition-transform duration-300 group-hover:scale-105" />
          <div className="flex flex-col leading-tight">
            <span className="font-display text-lg font-semibold tracking-tight text-ink">
              {tx("brand_name", "Dar Al Karama")}
            </span>
            <span
              className="text-[11px] font-medium text-muted"
              style={{ fontFamily: "var(--font-noto-naskh), serif" }}
            >
              {tx("brand_arabic", "دار الكرامة")}
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Navigation principale">
          {navItems.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={withLang(item.href)}
                className={`rounded-full px-3 py-2 text-sm font-medium transition ${
                  active
                    ? "bg-gold-soft/75 text-ink"
                    : "text-muted hover:bg-surface/80 hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleLocale}
            disabled={isPending}
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-gold hover:bg-gold-soft/40 disabled:opacity-60"
            title={locale === "fr" ? "Passer en arabe" : "التبديل إلى الفرنسية"}
          >
            <Globe className="h-3.5 w-3.5 text-gold" />
            <span>{locale === "fr" ? "عربي" : "FR"}</span>
          </button>

          <Link
            href={withLang("/don")}
            className="hidden items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-fg shadow-sm transition hover:bg-primary-hover sm:inline-flex"
          >
            <HeartHandshake className="h-4 w-4" />
            <span>{tx("nav_donate", "Faire un don")}</span>
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface text-ink transition hover:border-gold lg:hidden"
            aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="border-t border-line bg-surface lg:hidden">
          <nav className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-4">
            {navItems.map((item) => {
              const active = pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={withLang(item.href)}
                  onClick={() => setMenuOpen(false)}
                  className={`rounded-xl px-4 py-3 text-sm font-medium transition ${
                    active ? "bg-gold-soft/70 text-ink" : "text-ink/85 hover:bg-bg"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href={withLang("/documents")}
              onClick={() => setMenuOpen(false)}
              className="rounded-xl px-4 py-3 text-sm font-medium text-muted hover:bg-bg"
            >
              {locale === "ar" ? "الوثائق والتزامن" : "Documents & Drive"}
            </Link>
            <Link
              href="/admin"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-forest hover:bg-bg"
            >
              <Lock className="h-4 w-4" />
              <span>{tx("nav_admin", "Administration")}</span>
            </Link>
            <Link
              href={withLang("/don")}
              onClick={() => setMenuOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-fg"
            >
              <HeartHandshake className="h-4 w-4" />
              <span>{tx("nav_donate", "Faire un don")}</span>
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}

export function SiteFooter({ data, locale }: { data: PublicSiteData; locale: Locale }) {
  const langFallback = useLangQueryFallback(locale);
  const withLang = (href: string) => appendLangParam(href, langFallback);
  const tx = (key: string, fallback = "") => tKey(data.texts, key, locale, fallback);
  const phone = tx("contact_phone", "+212 5 22 48 19 30");
  const email = tx("contact_email", "bonjour@daralkarama.org");

  return (
    <footer className="mt-20 border-t border-forest/20 bg-forest text-forest-fg">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-16">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link href={withLang("/")} className="inline-flex items-center gap-3">
              <LogoMark className="h-10 w-10 ring-1 ring-forest-fg/20 rounded-lg" />
              <div className="leading-tight">
                <div className="font-display text-xl font-semibold text-forest-fg">
                  {tx("brand_name", "Dar Al Karama")}
                </div>
                <div
                  className="text-sm text-gold-soft"
                  style={{ fontFamily: "var(--font-noto-naskh), serif" }}
                >
                  {tx("brand_arabic", "دار الكرامة")}
                </div>
              </div>
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-forest-fg/78">
              {tx("footer_description")}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href={withLang("/don")}
                className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-fg transition hover:bg-primary-hover"
              >
                <HeartHandshake className="h-3.5 w-3.5" />
                {tx("nav_donate", "Faire un don")}
              </Link>
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 rounded-full border border-forest-fg/25 px-4 py-2 text-xs font-medium text-forest-fg/90 transition hover:bg-forest-fg/10"
              >
                <Lock className="h-3.5 w-3.5" />
                {tx("nav_admin", "Administration")}
              </Link>
            </div>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-gold-soft">
              {tx("footer_nav_heading", "Aller vers")}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-forest-fg/80">
              <li>
                <Link href={withLang("/a-propos")} className="transition hover:text-forest-fg">
                  {tx("nav_about", "L'association")}
                </Link>
              </li>
              <li>
                <Link href={withLang("/actions")} className="transition hover:text-forest-fg">
                  {tx("nav_actions", "Nos actions")}
                </Link>
              </li>
              <li>
                <Link href={withLang("/actualites")} className="transition hover:text-forest-fg">
                  {tx("nav_news", "Actualités")}
                </Link>
              </li>
              <li>
                <Link href={withLang("/parrainage")} className="transition hover:text-forest-fg">
                  {tx("nav_sponsor", "Parrainage")}
                </Link>
              </li>
              <li>
                <Link href={withLang("/benevolat")} className="transition hover:text-forest-fg">
                  {tx("nav_volunteer", "Bénévolat")}
                </Link>
              </li>
              <li>
                <Link href={withLang("/contact")} className="transition hover:text-forest-fg">
                  {tx("nav_contact", "Contact")}
                </Link>
              </li>
              <li>
                <Link href={withLang("/documents")} className="transition hover:text-forest-fg">
                  {locale === "ar" ? "الوثائق والتزامن" : "Documents & Drive"}
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-gold-soft">
              {tx("footer_office_heading", "Le local")}
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-forest-fg/82">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-soft" />
                <div>
                  <div>{tx("contact_address_line1")}</div>
                  <div>{tx("contact_address_line2")}</div>
                </div>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-gold-soft" />
                <a
                  href={`tel:${phone.replace(/\s+/g, "")}`}
                  dir="ltr"
                  className="hover:text-forest-fg"
                >
                  {phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-gold-soft" />
                <a href={`mailto:${email}`} dir="ltr" className="hover:text-forest-fg">
                  {email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold-soft" />
                <span>{tx("contact_permanence")}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-forest-fg/15 pt-6 text-xs text-forest-fg/65 sm:flex-row sm:items-center sm:justify-between">
          <p>{tx("footer_copyright")}</p>
          <p className="max-w-lg sm:text-end">{tx("footer_disclaimer")}</p>
        </div>
      </div>
    </footer>
  );
}

export function SiteShell({ data, locale, children }: SiteShellProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <LocaleLinkPreserver locale={locale} />
      <SiteHeader data={data} locale={locale} />
      <main className="flex-1">{children}</main>
      <SiteFooter data={data} locale={locale} />
    </div>
  );
}
