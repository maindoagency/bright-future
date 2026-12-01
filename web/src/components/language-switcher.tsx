"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing, type AppLocale } from "@/i18n/routing";
import { getAccessToken, setPreferredLocale } from "@/lib/auth-storage";

function apiBase(): string {
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL.replace(/\/$/, "");
  }
  if (typeof window !== "undefined") {
    return `${window.location.origin}/api/bf`;
  }
  return "http://127.0.0.1:8765";
}

export function LanguageSwitcher({ className = "" }: { className?: string }) {
  const t = useTranslations("language");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  async function onChange(next: AppLocale) {
    setPreferredLocale(next);
    const token = getAccessToken();
    if (token) {
      try {
        await fetch(`${apiBase()}/api/v1/accounts/me/language/`, {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ preferred_language: next }),
        });
      } catch {
        // Preference still applies locally even if sync fails.
      }
    }
    router.replace(pathname, { locale: next });
  }

  return (
    <label className={`inline-flex items-center gap-1 text-sm ${className}`}>
      <span className="sr-only">{t("label")}</span>
      <select
        aria-label={t("label")}
        className="cursor-pointer rounded-full border border-[var(--bf-border)] bg-white/80 px-3 py-1.5 text-[0.8rem] font-medium text-[var(--bf-ink)] outline-none transition hover:border-[var(--bf-teal)]"
        value={locale}
        onChange={(e) => onChange(e.target.value as AppLocale)}
      >
        {routing.locales.map((code) => (
          <option key={code} value={code}>
            {t(code)}
          </option>
        ))}
      </select>
    </label>
  );
}
