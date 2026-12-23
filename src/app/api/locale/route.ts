import { NextResponse } from "next/server";
import { buildCookieOptions } from "@/lib/cookies";
import { LOCALE_COOKIE, normalizeLocale } from "@/lib/i18n";

const LOCALE_TTL_SECONDS = 60 * 60 * 24 * 365;

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { locale?: string };
    const locale = normalizeLocale(body.locale);
    const res = NextResponse.json({ locale });
    res.cookies.set(
      LOCALE_COOKIE,
      locale,
      buildCookieOptions(req, {
        httpOnly: false,
        maxAge: LOCALE_TTL_SECONDS,
      })
    );
    return res;
  } catch {
    return NextResponse.json({ error: "Requête invalide" }, { status: 400 });
  }
}
