"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export function SiteFooter() {
  const t = useTranslations("footer");
  const brand = useTranslations();

  return (
    <footer className="border-t border-[var(--bf-border)] bg-[#eef7f4]">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <p className="font-[family-name:var(--font-display)] text-lg font-bold text-[var(--bf-teal-deep)]">
            {brand("brand")}
          </p>
          <p className="mt-2 text-sm text-[var(--bf-muted)]">{t("tagline")}</p>
        </div>
        <div className="text-sm text-[var(--bf-muted)]">
          <p className="font-semibold text-[var(--bf-ink)]">{t("explore")}</p>
          <ul className="mt-2 space-y-1">
            <li>
              <Link href="/scholarships">{t("findScholarships")}</Link>
            </li>
            <li>
              <Link href="/mentors">{t("findMentors")}</Link>
            </li>
            <li>
              <Link href="/for-providers">{t("forProviders")}</Link>
            </li>
          </ul>
        </div>
        <div className="text-sm text-[var(--bf-muted)]">
          <p className="font-semibold text-[var(--bf-ink)]">{t("legal")}</p>
          <ul className="mt-2 space-y-1">
            <li>
              <Link href="/privacy">{t("privacy")}</Link>
            </li>
            <li>
              <Link href="/terms">{t("terms")}</Link>
            </li>
            <li>
              <Link href="/safeguarding">{t("safeguarding")}</Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
