/**
 * Pure Web-API cookie attribute helpers (safe in Edge Middleware and Node routes).
 *
 * Uses `SameSite=None; Secure; Partitioned` (CHIPS) on HTTPS preview/cross-site
 * iframe hosts (such as Arena.ai embedding `*.e2b.app`), `SameSite=Lax; Secure`
 * on first-party HTTPS production, and `SameSite=Lax` on plain HTTP localhost.
 */

export function isHttpsRequest(req?: Request): boolean {
  if (!req) {
    return process.env.VERCEL === "1";
  }
  const forwardedProto = (req.headers.get("x-forwarded-proto") || "")
    .split(",")[0]
    ?.trim()
    .toLowerCase();
  if (forwardedProto === "https") return true;
  if (forwardedProto === "http") return false;

  const host = (
    req.headers.get("x-forwarded-host") ||
    req.headers.get("host") ||
    ""
  ).toLowerCase();
  if (host.endsWith(".e2b.app") || host.endsWith(".vercel.app")) {
    return true;
  }
  return req.url.startsWith("https://");
}

export function isCrossSiteEmbedRequest(req?: Request): boolean {
  if (!req) return false;
  const host = (
    req.headers.get("x-forwarded-host") ||
    req.headers.get("host") ||
    ""
  ).toLowerCase();
  const secFetchSite = req.headers.get("sec-fetch-site");
  const secFetchDest = req.headers.get("sec-fetch-dest");
  return (
    host.endsWith(".e2b.app") ||
    secFetchSite === "cross-site" ||
    secFetchDest === "iframe"
  );
}

export function buildCookieOptions(
  req: Request | undefined,
  opts: { httpOnly: boolean; maxAge: number }
) {
  const secure = isHttpsRequest(req);
  const crossSite = secure && isCrossSiteEmbedRequest(req);

  if (crossSite) {
    return {
      httpOnly: opts.httpOnly,
      sameSite: "none" as const,
      secure: true,
      partitioned: true,
      path: "/",
      maxAge: opts.maxAge,
    };
  }

  return {
    httpOnly: opts.httpOnly,
    sameSite: "lax" as const,
    secure,
    path: "/",
    maxAge: opts.maxAge,
  };
}
