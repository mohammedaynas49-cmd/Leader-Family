"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Lock, ShieldCheck } from "lucide-react";
import { LogoMark } from "@/components/public/LogoMark";
import {
  AdminDashboardClient,
  type AdminBootstrapPayload,
} from "./AdminDashboardClient";
import { adminFetch, getAdminToken, setAdminToken } from "./admin-fetch";

export function LoginForm({ showDemoHints }: { showDemoHints: boolean }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [restoring, setRestoring] = useState(true);
  const [inlineSession, setInlineSession] = useState<AdminBootstrapPayload | null>(null);

  // Restore an existing Bearer session seamlessly when embedded preview iframes block cookies.
  useEffect(() => {
    const token = getAdminToken();
    if (!token) {
      setRestoring(false);
      return;
    }
    let cancelled = false;
    adminFetch("/api/admin/bootstrap", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) {
          setAdminToken(null);
          return;
        }
        const payload = (await res.json()) as AdminBootstrapPayload;
        if (!cancelled) {
          setInlineSession(payload);
        }
      })
      .catch(() => {
        setAdminToken(null);
      })
      .finally(() => {
        if (!cancelled) setRestoring(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (inlineSession) {
    return (
      <AdminDashboardClient
        initial={inlineSession}
        onLogout={() => {
          setInlineSession(null);
          setPassword("");
          setError("");
        }}
      />
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = (await res.json()) as { error?: string; token?: string };
      if (!res.ok) throw new Error(json.error || "Connexion impossible.");

      // Test whether the browser kept the HttpOnly cookie.
      const cookieCheck = await fetch("/api/auth/me", {
        credentials: "include",
        cache: "no-store",
      });

      if (cookieCheck.ok) {
        setAdminToken(null);
        window.location.assign("/admin");
        return;
      }

      // Embedded iframe blocked cookies: authenticate seamlessly in-place with signed session header.
      if (json.token) {
        setAdminToken(json.token);
        const bootRes = await adminFetch("/api/admin/bootstrap", { cache: "no-store" });
        if (!bootRes.ok) {
          setAdminToken(null);
          let detail = "";
          try {
            const errJson = (await bootRes.json()) as { error?: string };
            detail = errJson.error || "";
          } catch {
            // Non-JSON error body
          }
          throw new Error(
            `Impossible de charger le tableau de bord d’administration (HTTP ${bootRes.status}${detail ? ` : ${detail}` : ""}).`
          );
        }
        const payload = (await bootRes.json()) as AdminBootstrapPayload;
        setInlineSession(payload);
        return;
      }

      throw new Error(
        "Votre navigateur bloque le cookie de session dans l’aperçu intégré. Ouvrez l’application dans un nouvel onglet."
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur de connexion.");
    } finally {
      setLoading(false);
    }
  };

  if (restoring) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg px-4 py-12">
        <div className="text-sm text-muted">Vérification de la session...</div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <Link href="/" className="inline-flex items-center gap-3">
            <LogoMark className="h-11 w-11" />
            <div className="text-start leading-tight">
              <div className="font-display text-2xl font-semibold text-ink">
                Dar Al Karama
              </div>
              <div
                className="text-xs text-muted"
                style={{ fontFamily: "var(--font-noto-naskh), serif" }}
              >
                دار الكرامة · لوحة الإدارة
              </div>
            </div>
          </Link>
        </div>

        <form onSubmit={handleSubmit} className="card-warm space-y-5 p-7 sm:p-8">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-gold-soft/75 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-forest">
              <Lock className="h-3 w-3" /> Espace sécurisé
            </div>
            <h1 className="mt-3 font-display text-3xl font-medium text-ink">
              Connexion administration
            </h1>
            <p className="mt-1 text-sm text-muted">
              Modifiez, ajoutez ou retirez les contenus bilingues (FR / AR) du site.
            </p>
          </div>

          <div>
            <label htmlFor="email" className="text-sm font-medium text-ink">
              Adresse email
            </label>
            <input
              id="email"
              type="email"
              required
              dir="ltr"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@daralkarama.org"
              className="mt-1.5 w-full rounded-xl border border-line bg-bg/50 px-4 py-2.5 text-sm text-ink focus:border-gold focus:bg-surface focus:outline-none focus:ring-2 focus:ring-gold/25"
            />
          </div>

          <div>
            <label htmlFor="password" className="text-sm font-medium text-ink">
              Mot de passe
            </label>
            <input
              id="password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-line bg-bg/50 px-4 py-2.5 text-sm text-ink focus:border-gold focus:bg-surface focus:outline-none focus:ring-2 focus:ring-gold/25"
            />
          </div>

          {error && (
            <p className="rounded-xl border border-primary/30 bg-primary/10 px-4 py-2.5 text-sm text-primary">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-forest px-6 py-3 text-sm font-semibold text-forest-fg transition hover:bg-forest-hover disabled:opacity-60"
          >
            {loading ? "Connexion..." : "Se connecter"}
          </button>

          {showDemoHints && (
            <div className="rounded-2xl border border-dashed border-gold/60 bg-gold-soft/35 p-4 text-xs text-ink/90">
              <div className="flex items-center gap-1.5 font-semibold text-forest">
                <ShieldCheck className="h-4 w-4" />
                Comptes initiaux (à modifier avant la mise en ligne)
              </div>
              <div className="mt-2 space-y-1 font-mono text-[11px]">
                <div>Admin : admin@daralkarama.org / KaramaAdmin2026!</div>
                <div>Éditeur : editeur@daralkarama.org / KaramaEdit2026!</div>
              </div>
              <div className="mt-2.5 flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEmail("admin@daralkarama.org");
                    setPassword("KaramaAdmin2026!");
                  }}
                  className="rounded-full bg-surface px-3 py-1 text-[11px] font-semibold border border-line hover:border-gold"
                >
                  Remplir Admin
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEmail("editeur@daralkarama.org");
                    setPassword("KaramaEdit2026!");
                  }}
                  className="rounded-full bg-surface px-3 py-1 text-[11px] font-semibold border border-line hover:border-gold"
                >
                  Remplir Éditeur
                </button>
              </div>
            </div>
          )}
        </form>

        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Retour au site public
          </Link>
        </div>
      </div>
    </div>
  );
}
