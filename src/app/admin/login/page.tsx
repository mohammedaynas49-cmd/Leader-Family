import { redirect } from "next/navigation";
import { getSessionFromCookies } from "@/lib/auth";
import { LoginForm } from "@/components/admin/LoginForm";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const session = await getSessionFromCookies();
  if (session) {
    redirect("/admin");
  }

  // Only show demo credentials when not using a custom ADMIN_SEED_PASSWORD on Vercel production
  const showDemoHints =
    process.env.VERCEL_ENV !== "production" || !process.env.ADMIN_SEED_PASSWORD;

  return <LoginForm showDemoHints={showDemoHints} />;
}
