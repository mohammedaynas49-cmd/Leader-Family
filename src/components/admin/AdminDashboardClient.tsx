"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  HandHeart,
  HeartHandshake,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Newspaper,
  Plus,
  Shield,
  Users,
  X,
} from "lucide-react";
import type {
  ActionItem,
  AuditEntry,
  CityItem,
  DonationTier,
  GoogleSheetsConfig,
  ImpactMetric,
  MediaAsset,
  Milestone,
  NewsItem,
  Partner,
  Pillar,
  PublicAdminUser,
  SiteTextEntry,
  SponsoredChild,
  Submission,
  TeamMember,
  Testimonial,
  TransparencySlice,
  UserRole,
} from "@/lib/types";
import { formatDateTime } from "@/lib/i18n";
import { LogoMark } from "@/components/public/LogoMark";
import { ToastBanner } from "./AdminPrimitives";
import { adminFetch, setAdminToken } from "./admin-fetch";
import { TextsPanel } from "./TextsPanel";
import { ActionsPanel } from "./ActionsPanel";
import { NewsPanel } from "./NewsPanel";
import { CommunityPanel } from "./CommunityPanel";
import { ChildrenPanel } from "./ChildrenPanel";
import { ImpactPanel } from "./ImpactPanel";
import { SubmissionsPanel } from "./SubmissionsPanel";
import { MediaPanel } from "./MediaPanel";
import { UsersPanel } from "./UsersPanel";
import { SheetsPanel } from "./SheetsPanel";

export interface AdminBootstrapPayload {
  session: {
    uid: string;
    email: string;
    name: string;
    role: UserRole;
  };
  storageMode: "vercel_kv" | "local_file" | "tmp_ephemeral";
  authSecretConfigured: boolean;
  sheetsCaps: {
    spreadsheetId: string;
    tabName: string;
    driveFolderId: string;
    csvUrl: string;
    hasServiceAccount: boolean;
    serviceAccountEmail: string;
    canPull: boolean;
    canPush: boolean;
  };
  data: {
    updatedAt: string;
    texts: SiteTextEntry[];
    metrics: ImpactMetric[];
    pillars: Pillar[];
    actions: ActionItem[];
    news: NewsItem[];
    team: TeamMember[];
    testimonials: Testimonial[];
    partners: Partner[];
    children: SponsoredChild[];
    transparency: TransparencySlice[];
    milestones: Milestone[];
    cities: CityItem[];
    donationTiers: DonationTier[];
    submissions: Submission[];
    media: MediaAsset[];
    users: PublicAdminUser[];
    audit: AuditEntry[];
    sheets: GoogleSheetsConfig;
  };
}

type SectionKey =
  | "overview"
  | "texts"
  | "actions"
  | "news"
  | "community"
  | "children"
  | "impact"
  | "submissions"
  | "media"
  | "users"
  | "sheets";

export function AdminDashboardClient({
  initial,
  onLogout,
}: {
  initial: AdminBootstrapPayload;
  onLogout?: () => void;
}) {
  const [section, setSection] = useState<SectionKey>("overview");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [state, setState] = useState(initial.data);
  const [sheetsCaps, setSheetsCaps] = useState(initial.sheetsCaps);
  const [storageMode, setStorageMode] = useState(initial.storageMode);
  const [toast, setToast] = useState<{ type: "ok" | "error"; message: string } | null>(null);

  const isAdmin = initial.session.role === "admin";
  const newSubmissionsCount = state.submissions.filter((s) => s.status === "nouveau").length;

  const notify = (type: "ok" | "error", message: string) => {
    setToast({ type, message });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 4500);
  };

  const reloadAll = async () => {
    const res = await adminFetch("/api/admin/bootstrap", { cache: "no-store" });
    if (res.ok) {
      const json = (await res.json()) as AdminBootstrapPayload;
      setState(json.data);
      setSheetsCaps(json.sheetsCaps);
      setStorageMode(json.storageMode);
    }
  };

  const handleLogout = async () => {
    setAdminToken(null);
    try {
      await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    } catch {
      // Ignore network errors on logout
    }
    if (onLogout) {
      onLogout();
    } else {
      window.location.assign("/admin/login");
    }
  };

  const navItems: Array<{
    key: SectionKey;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: number;
    adminOnly?: boolean;
  }> = [
    { key: "overview", label: "Tableau de bord", icon: LayoutDashboard },
    { key: "texts", label: "Textes FR / AR", icon: FileText, badge: state.texts.length },
    { key: "actions", label: "Nos actions", icon: HandHeart, badge: state.actions.length },
    { key: "news", label: "Actualités", icon: Newspaper, badge: state.news.length },
    { key: "community", label: "Équipe & Paroles", icon: Users },
    { key: "children", label: "Parrainage", icon: HeartHandshake, badge: state.children.length },
    { key: "impact", label: "Impact & Chiffres", icon: BarChart3 },
    { key: "submissions", label: "Demandes reçues", icon: Inbox, badge: newSubmissionsCount || undefined },
    { key: "media", label: "Médiathèque", icon: ImageIcon, badge: state.media.length },
    { key: "users", label: "Utilisateurs", icon: Shield, adminOnly: true },
    { key: "sheets", label: "Google Sheets", icon: FileSpreadsheet, adminOnly: true },
  ];

  const visibleNav = navItems.filter((n) => !n.adminOnly || isAdmin);

  const sidebarContent = (
    <div className="flex h-full flex-col bg-forest text-forest-fg">
      <div className="flex items-center justify-between border-b border-forest-fg/12 px-5 py-5">
        <Link href="/admin" className="flex items-center gap-2.5">
          <LogoMark className="h-9 w-9 ring-1 ring-forest-fg/20 rounded-lg" />
          <div className="leading-tight">
            <div className="font-display text-lg font-semibold text-forest-fg">
              Dar Al Karama
            </div>
            <div className="text-[11px] text-gold-soft">Administration CMS</div>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          className="rounded-full p-1 text-forest-fg/75 hover:bg-forest-fg/10 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {visibleNav.map((item) => {
          const active = section === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                setSection(item.key);
                setMobileNavOpen(false);
              }}
              className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                active
                  ? "bg-forest-fg text-forest shadow-sm"
                  : "text-forest-fg/80 hover:bg-forest-fg/10 hover:text-forest-fg"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <item.icon className={`h-4 w-4 ${active ? "text-primary" : "text-gold-soft"}`} />
                <span>{item.label}</span>
              </span>
              {item.badge !== undefined && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    item.key === "submissions" && newSubmissionsCount > 0
                      ? "bg-primary text-primary-fg"
                      : active
                        ? "bg-forest/12 text-forest"
                        : "bg-forest-fg/12 text-forest-fg/85"
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="space-y-3 border-t border-forest-fg/12 p-4">
        <div className="rounded-xl bg-forest-fg/8 p-3">
          <div className="truncate text-xs font-semibold text-forest-fg">
            {initial.session.name}
          </div>
          <div className="truncate text-[11px] text-forest-fg/65" dir="ltr">
            {initial.session.email}
          </div>
          <span className="mt-1.5 inline-block rounded-full bg-gold-soft/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-gold-soft">
            {isAdmin ? "Administrateur" : "Éditeur"}
          </span>
        </div>
        <div className="flex gap-2">
          <Link
            href="/"
            className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-forest-fg/20 px-3 py-2 text-xs font-medium text-forest-fg/90 hover:bg-forest-fg/10"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Voir le site
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center justify-center rounded-full border border-forest-fg/20 p-2 text-forest-fg/85 hover:bg-primary hover:border-primary hover:text-primary-fg"
            title="Déconnexion"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-bg" dir="ltr">
      {/* Desktop Sidebar */}
      <aside className="hidden w-68 shrink-0 lg:sticky lg:top-0 lg:block lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-72 max-w-[85vw]">{sidebarContent}</div>
          <div className="flex-1 bg-ink/50" onClick={() => setMobileNavOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-surface/92 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="rounded-xl border border-line p-2 lg:hidden"
              aria-label="Menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-xs font-semibold uppercase tracking-widest text-muted">
              {visibleNav.find((n) => n.key === section)?.label}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-[11px] text-muted sm:inline">
              Dernière mise à jour : {formatDateTime(state.updatedAt, "fr")}
            </span>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-bg px-3.5 py-1.5 text-xs font-semibold text-ink hover:border-gold"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Site public
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">
          {section === "overview" && (
            <div className="space-y-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h1 className="font-display text-3xl font-medium text-ink sm:text-4xl">
                    Bonjour {initial.session.name}
                  </h1>
                  <p className="mt-1 text-sm text-muted">
                    Modifiez, ajoutez ou retirez les contenus du site Dar Al Karama en français et en arabe.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setSection("actions")}
                    className="inline-flex items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-xs font-semibold text-forest-fg"
                  >
                    <Plus className="h-3.5 w-3.5" /> Gérer les actions
                  </button>
                  <button
                    type="button"
                    onClick={() => setSection("news")}
                    className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-fg"
                  >
                    <Plus className="h-3.5 w-3.5" /> Publier une actualité
                  </button>
                </div>
              </div>

              {/* KPIs */}
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {[
                  { label: "Textes FR / AR", value: state.texts.length, sub: "Synchronisables Sheets", target: "texts" as SectionKey },
                  { label: "Actions actives", value: state.actions.filter((a) => a.published).length, sub: `${state.actions.length} au total`, target: "actions" as SectionKey },
                  { label: "Actualités", value: state.news.filter((n) => n.published).length, sub: `${state.news.length} articles`, target: "news" as SectionKey },
                  { label: "Demandes nouvelles", value: newSubmissionsCount, sub: `${state.submissions.length} reçues`, target: "submissions" as SectionKey },
                ].map((k) => (
                  <button
                    key={k.label}
                    type="button"
                    onClick={() => setSection(k.target)}
                    className="card-warm card-warm-hover p-5 text-start"
                  >
                    <div className="text-xs font-semibold uppercase tracking-wider text-muted">
                      {k.label}
                    </div>
                    <div className="mt-2 font-display text-4xl font-semibold text-forest">
                      {k.value}
                    </div>
                    <div className="mt-1 text-xs text-muted">{k.sub}</div>
                  </button>
                ))}
              </div>

              <div className="grid gap-6 lg:grid-cols-12">
                {/* Recent Submissions */}
                <div className="card-warm p-6 lg:col-span-7">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-2xl font-medium text-ink">
                      Dernières demandes reçues
                    </h2>
                    <button
                      type="button"
                      onClick={() => setSection("submissions")}
                      className="text-xs font-semibold text-primary hover:underline"
                    >
                      Tout voir →
                    </button>
                  </div>
                  <div className="mt-4 divide-y divide-line/70">
                    {state.submissions.slice(0, 5).map((s) => {
                      const statusMap = {
                        nouveau: { label: "Nouveau", cls: "bg-primary/12 text-primary" },
                        en_cours: { label: "En cours", cls: "bg-gold-soft text-ink" },
                        traite: { label: "Traité", cls: "bg-forest/10 text-forest" },
                        archive: { label: "Archivé", cls: "bg-bg text-muted" },
                      }[s.status];
                      const typeLabel = {
                        don: "DON",
                        parrainage: "PARRAINAGE",
                        benevolat: "BÉNÉVOLAT",
                        contact: "CONTACT",
                      }[s.type];
                      return (
                        <div key={s.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                          <div className="min-w-0">
                            <div className="truncate font-semibold text-ink">{s.name}</div>
                            <div className="text-xs text-muted">
                              {typeLabel} · {s.reference}
                            </div>
                          </div>
                          <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${statusMap.cls}`}>
                            {statusMap.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Sync & Storage Status */}
                <div className="card-warm space-y-4 p-6 lg:col-span-5">
                  <h2 className="font-display text-2xl font-medium text-ink">
                    État de la plateforme
                  </h2>
                  <div className="space-y-3 text-xs">
                    <div className="rounded-xl bg-bg/70 p-3">
                      <div className="font-semibold text-ink">Google Sheets (« {state.sheets.tabName} »)</div>
                      <div className="mt-1 text-muted">
                        Dernière synchro : {formatDateTime(state.sheets.lastSyncAt, "fr")}
                      </div>
                      <div className="mt-0.5 text-forest">
                        {sheetsCaps.canPush
                          ? "API lecture + écriture active"
                          : sheetsCaps.canPull
                            ? "Lecture CSV publiée active"
                            : "Import / Export CSV prêt"}
                      </div>
                    </div>
                    <div className="rounded-xl bg-bg/70 p-3">
                      <div className="font-semibold text-ink">Stockage Vercel</div>
                      <div className="mt-1 text-muted">
                        {storageMode === "vercel_kv"
                          ? "Upstash Redis / Vercel KV connecté"
                          : storageMode === "tmp_ephemeral"
                            ? "Temporaire (/tmp) — configurez Upstash Redis sur Vercel"
                            : "Fichier JSON local (data/runtime-db.json)"}
                      </div>
                    </div>
                    <div className="rounded-xl bg-bg/70 p-3">
                      <div className="font-semibold text-ink">Équipe & Parrainage</div>
                      <div className="mt-1 text-muted">
                        {state.team.length} membres · {state.testimonials.length} témoignages · {state.children.length} profils parrainage
                      </div>
                    </div>
                  </div>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => setSection("sheets")}
                      className="w-full rounded-full border border-line bg-surface px-4 py-2.5 text-xs font-semibold text-ink hover:border-gold"
                    >
                      Configurer Google Sheets & Vercel
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {section === "texts" && (
            <TextsPanel
              texts={state.texts}
              onChange={(texts) => setState((prev) => ({ ...prev, texts, updatedAt: new Date().toISOString() }))}
              onNotify={notify}
            />
          )}

          {section === "actions" && (
            <ActionsPanel
              actions={state.actions}
              media={state.media}
              onChange={(actions) => setState((prev) => ({ ...prev, actions, updatedAt: new Date().toISOString() }))}
              onMediaChange={(media) => setState((prev) => ({ ...prev, media }))}
              onNotify={notify}
            />
          )}

          {section === "news" && (
            <NewsPanel
              news={state.news}
              media={state.media}
              onChange={(news) => setState((prev) => ({ ...prev, news, updatedAt: new Date().toISOString() }))}
              onMediaChange={(media) => setState((prev) => ({ ...prev, media }))}
              onNotify={notify}
            />
          )}

          {section === "community" && (
            <CommunityPanel
              team={state.team}
              testimonials={state.testimonials}
              partners={state.partners}
              media={state.media}
              onTeamChange={(team) => setState((prev) => ({ ...prev, team }))}
              onTestimonialsChange={(testimonials) => setState((prev) => ({ ...prev, testimonials }))}
              onPartnersChange={(partners) => setState((prev) => ({ ...prev, partners }))}
              onMediaChange={(media) => setState((prev) => ({ ...prev, media }))}
              onNotify={notify}
            />
          )}

          {section === "children" && (
            <ChildrenPanel
              childrenList={state.children}
              onChange={(children) => setState((prev) => ({ ...prev, children }))}
              onNotify={notify}
            />
          )}

          {section === "impact" && (
            <ImpactPanel
              metrics={state.metrics}
              pillars={state.pillars}
              transparency={state.transparency}
              milestones={state.milestones}
              cities={state.cities}
              donationTiers={state.donationTiers}
              onUpdated={(partial) => setState((prev) => ({ ...prev, ...partial, updatedAt: new Date().toISOString() }))}
              onNotify={notify}
            />
          )}

          {section === "submissions" && (
            <SubmissionsPanel
              submissions={state.submissions}
              role={initial.session.role}
              onChange={(submissions) => setState((prev) => ({ ...prev, submissions }))}
              onNotify={notify}
            />
          )}

          {section === "media" && (
            <MediaPanel
              media={state.media}
              onChange={(media) => setState((prev) => ({ ...prev, media }))}
              onNotify={notify}
            />
          )}

          {section === "users" && isAdmin && (
            <UsersPanel
              users={state.users}
              currentUserId={initial.session.uid}
              onChange={(users) => setState((prev) => ({ ...prev, users }))}
              onNotify={notify}
            />
          )}

          {section === "sheets" && isAdmin && (
            <SheetsPanel
              sheets={state.sheets}
              sheetsCaps={sheetsCaps}
              storageMode={storageMode}
              authSecretConfigured={initial.authSecretConfigured}
              audit={state.audit}
              onSheetsChange={(sheets, caps) => {
                setState((prev) => ({ ...prev, sheets }));
                setSheetsCaps(caps);
              }}
              onTextsChange={(texts) => setState((prev) => ({ ...prev, texts }))}
              onReloadAll={reloadAll}
              onNotify={notify}
            />
          )}
        </main>
      </div>

      <ToastBanner toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
