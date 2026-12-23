import { NextResponse, type NextRequest } from "next/server";
import { buildCookieOptions } from "@/lib/cookies";
import { LOCALE_COOKIE } from "@/lib/i18n";

export function middleware(req: NextRequest) {
  const langParam = req.nextUrl.searchParams.get("lang");
  if (langParam !== "ar" && langParam !== "fr") {
    return NextResponse.next();
  }

  const requestHeaders = new Headers(req.headers);
  requestHeaders.set("x-dak-locale", langParam);

  const res = NextResponse.next({
    request: { headers: requestHeaders },
  });

  res.cookies.set(
    LOCALE_COOKIE,
    langParam,
    buildCookieOptions(req, {
      httpOnly: false,
      maxAge: 60 * 60 * 24 * 365,
    })
  );

  return res;
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|photos|favicon\\.svg|og\\.jpg).*)"],
};
