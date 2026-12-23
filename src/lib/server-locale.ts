import { cookies, headers } from "next/headers";
import { LOCALE_COOKIE, normalizeLocale } from "./i18n";
import type { Locale } from "./types";

export async function getServerLocale(): Promise<Locale> {
  const hdrs = await headers();
  const headerLocale = hdrs.get("x-dak-locale");
  if (headerLocale === "ar" || headerLocale === "fr") {
    return headerLocale;
  }
  const store = await cookies();
  return normalizeLocale(store.get(LOCALE_COOKIE)?.value);
}
