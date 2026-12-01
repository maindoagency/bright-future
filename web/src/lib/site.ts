import { routing } from "@/i18n/routing";

export const SITE_NAME = "BrightFuture";
export const SITE_TAGLINE = "Mentors. Scholarships. Brighter futures.";

export function getSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL ||
    process.env.VERCEL_URL ||
    "https://web-zeta-hazel-72.vercel.app";
  const withProtocol = raw.startsWith("http") ? raw : `https://${raw}`;
  return withProtocol.replace(/\/$/, "");
}

export function absoluteUrl(path = "/"): string {
  const base = getSiteUrl();
  if (!path || path === "/") return base;
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

export function localePath(locale: string, path = "/"): string {
  const normalized = path === "/" ? "" : path.startsWith("/") ? path : `/${path}`;
  return `/${locale}${normalized}`;
}

export function hreflangMap(path = "/"): Record<string, string> {
  const entries = Object.fromEntries(
    routing.locales.map((locale) => [
      locale,
      absoluteUrl(localePath(locale, path)),
    ]),
  ) as Record<string, string>;
  entries["x-default"] = absoluteUrl(localePath(routing.defaultLocale, path));
  return entries;
}

export const PUBLIC_PATHS = [
  "/",
  "/scholarships",
  "/mentors",
  "/joblift",
  "/joblift/jobs",
  "/joblift/for-seekers",
  "/joblift/for-businesses",
  "/how-it-works",
  "/about",
  "/for-providers",
  "/privacy",
  "/terms",
  "/safeguarding",
  "/login",
  "/register",
] as const;
