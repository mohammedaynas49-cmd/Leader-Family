import { redirect } from "next/navigation";
import { getSessionFromCookies, toPublicUser } from "@/lib/auth";
import { getSheetsCapabilities } from "@/lib/google-sheets";
import { getStorageMode, readDb } from "@/lib/storage";
import {
  AdminDashboardClient,
  type AdminBootstrapPayload,
} from "@/components/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getSessionFromCookies();
  if (!session) {
    redirect("/admin/login");
  }

  const db = await readDb();
  const activeUser = db.users.find((u) => u.id === session.uid && u.active);
  if (!activeUser) {
    redirect("/admin/login");
  }

  const payload: AdminBootstrapPayload = {
    session: {
      uid: activeUser.id,
      email: activeUser.email,
      name: activeUser.name,
      role: activeUser.role,
    },
    storageMode: getStorageMode(),
    authSecretConfigured: Boolean(
      process.env.AUTH_SECRET && process.env.AUTH_SECRET.length >= 16
    ),
    sheetsCaps: getSheetsCapabilities(db.sheets),
    data: {
      updatedAt: db.updatedAt,
      texts: db.texts,
      metrics: [...db.metrics].sort((a, b) => a.order - b.order),
      pillars: [...db.pillars].sort((a, b) => a.order - b.order),
      actions: [...db.actions].sort((a, b) => a.order - b.order),
      news: [...db.news].sort((a, b) => b.date.localeCompare(a.date)),
      team: [...db.team].sort((a, b) => a.order - b.order),
      testimonials: [...db.testimonials].sort((a, b) => a.order - b.order),
      partners: [...db.partners].sort((a, b) => a.order - b.order),
      children: db.children,
      transparency: [...db.transparency].sort((a, b) => a.order - b.order),
      milestones: [...db.milestones].sort((a, b) => a.order - b.order),
      cities: [...db.cities].sort((a, b) => a.order - b.order),
      donationTiers: [...db.donationTiers].sort((a, b) => a.order - b.order),
      submissions: db.submissions,
      media: db.media,
      users: activeUser.role === "admin" ? db.users.map(toPublicUser) : [],
      audit: db.audit.slice(0, 60),
      sheets: db.sheets,
    },
  };

  return <AdminDashboardClient initial={payload} />;
}
