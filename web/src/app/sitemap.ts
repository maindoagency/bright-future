import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { PUBLIC_PATHS, absoluteUrl, localePath } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [];

  for (const path of PUBLIC_PATHS) {
    for (const locale of routing.locales) {
      const languages = Object.fromEntries(
        routing.locales.map((l) => [l, absoluteUrl(localePath(l, path))]),
      ) as Record<string, string>;
      languages["x-default"] = absoluteUrl(
        localePath(routing.defaultLocale, path),
      );

      entries.push({
        url: absoluteUrl(localePath(locale, path)),
        lastModified: now,
        changeFrequency: path === "/" ? "daily" : "weekly",
        priority: path === "/" ? 1 : path === "/scholarships" || path === "/mentors" ? 0.9 : 0.7,
        alternates: { languages },
      });
    }
  }

  return entries;
}
