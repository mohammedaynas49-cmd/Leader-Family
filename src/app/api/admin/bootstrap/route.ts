import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { requireEditorSession } from "@/lib/api-auth";
import { toPublicUser } from "@/lib/auth";
import { getSheetsCapabilities } from "@/lib/google-sheets";
import { getStorageMode, readDb } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET() {
  const { session, error } = await requireEditorSession();
  if (error) {
    const hdrs = await headers();
    console.warn("[admin/bootstrap] denied", {
      status: error.status,
      hasCookie: Boolean(hdrs.get("cookie")?.includes("dak_session=")),
      hasXDakSession: Boolean(hdrs.get("x-dak-session")),
      hasAuth: Boolean(hdrs.get("authorization")),
      origin: hdrs.get("origin") || "",
    });
    return error;
  }

  const db = await readDb();
  const sheetsCaps = getSheetsCapabilities(db.sheets);

  return NextResponse.json({
    session,
    storageMode: getStorageMode(),
    sheetsCaps,
    authSecretConfigured: Boolean(process.env.AUTH_SECRET && process.env.AUTH_SECRET.length >= 16),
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
      users: session.role === "admin" ? db.users.map(toPublicUser) : [],
      audit: db.audit.slice(0, 60),
      sheets: db.sheets,
    },
  });
}
