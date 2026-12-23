import Link from "next/link";
import { LogoMark } from "@/components/public/LogoMark";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-bg px-4 text-center">
      <LogoMark className="h-12 w-12" />
      <h1 className="mt-6 font-display text-5xl font-medium text-ink">404</h1>
      <p className="mt-3 max-w-md text-base text-muted">
        Cette page est introuvable ou a été déplacée.
      </p>
      <div className="mt-6 flex gap-3">
        <Link
          href="/"
          className="rounded-full bg-forest px-6 py-2.5 text-sm font-semibold text-forest-fg"
        >
          Retour à l’accueil
        </Link>
        <Link
          href="/actions"
          className="rounded-full border border-line bg-surface px-6 py-2.5 text-sm font-semibold text-ink"
        >
          Voir nos actions
        </Link>
      </div>
    </div>
  );
}
