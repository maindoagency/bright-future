"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { LanguageSwitcher } from "@/components/language-switcher";
import { Link, usePathname } from "@/i18n/navigation";

export function SiteHeader() {
  const t = useTranslations("nav");
  const brand = useTranslations();
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    { href: "/scholarships" as const, label: t("scholarships") },
    { href: "/mentors" as const, label: t("mentors") },
    { href: "/how-it-works" as const, label: t("howItWorks") },
    { href: "/about" as const, label: t("about") },
  ];

  const overHero = isHome && !scrolled;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        overHero
          ? "border-transparent bg-transparent"
          : "border-b border-[var(--bf-border)] bg-[var(--bf-bg)]/90 shadow-[0_8px_30px_rgba(6,40,32,0.06)] backdrop-blur-xl"
      }`}
    >
      <div className="bf-page-shell flex h-16 items-center justify-between gap-4">
        <Link
          href="/"
          className={`font-[family-name:var(--font-display)] text-xl font-extrabold tracking-tight ${
            overHero ? "text-white" : "text-[var(--bf-teal-deep)]"
          }`}
        >
          {brand("brand")}
        </Link>
        <nav
          className={`hidden items-center gap-7 text-[0.92rem] md:flex ${
            overHero ? "text-white/78" : "text-[var(--bf-muted)]"
          }`}
        >
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={overHero ? "hover:text-white" : "hover:text-[var(--bf-ink)]"}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2 sm:gap-3">
          <div className={overHero ? "[&_select]:border-white/25 [&_select]:bg-white/10 [&_select]:text-white" : ""}>
            <LanguageSwitcher />
          </div>
          <Link
            href="/login"
            className={`hidden rounded-full px-3.5 py-2 text-sm font-semibold sm:inline-flex ${
              overHero
                ? "text-white hover:bg-white/10"
                : "text-[var(--bf-teal)] hover:bg-[var(--bf-teal-soft)]"
            }`}
          >
            {t("login")}
          </Link>
          <Link
            href="/register"
            className={`rounded-full px-3.5 py-2 text-sm font-bold ${
              overHero
                ? "bg-white text-[var(--bf-teal-deep)] hover:bg-white/90"
                : "bg-[var(--bf-teal)] text-white hover:bg-[var(--bf-teal-deep)]"
            }`}
          >
            {t("getStarted")}
          </Link>
        </div>
      </div>
    </header>
  );
}
