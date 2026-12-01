"use client";

import { useTranslations } from "next-intl";
import { LanguageSwitcher } from "@/components/language-switcher";
import { Link } from "@/i18n/navigation";

export function SiteHeader() {
  const t = useTranslations("nav");
  const brand = useTranslations();

  const links = [
    { href: "/scholarships" as const, label: t("scholarships") },
    { href: "/mentors" as const, label: t("mentors") },
    { href: "/how-it-works" as const, label: t("howItWorks") },
    { href: "/about" as const, label: t("about") },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--bf-border)] bg-[var(--bf-bg)]/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="font-[family-name:var(--font-display)] text-lg font-bold tracking-tight text-[var(--bf-teal-deep)]"
        >
          {brand("brand")}
        </Link>
        <nav className="hidden items-center gap-6 text-sm text-[var(--bf-muted)] md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-[var(--bf-ink)]">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <Link
            href="/login"
            className="rounded-lg px-3 py-1.5 text-sm font-medium text-[var(--bf-teal)] hover:bg-teal-900/5"
          >
            {t("login")}
          </Link>
          <Link
            href="/register"
            className="rounded-lg bg-[var(--bf-teal)] px-3 py-1.5 text-sm font-semibold text-white hover:bg-teal-900"
          >
            {t("getStarted")}
          </Link>
        </div>
      </div>
    </header>
  );
}
