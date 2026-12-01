"use client";

import { useTranslations } from "next-intl";
import { BrandLogo } from "@/components/brand-logo";
import { Link } from "@/i18n/navigation";

export function SiteFooter() {
  const t = useTranslations("footer");

  return (
    <footer className="relative overflow-hidden border-t border-[var(--bf-border)] bg-[linear-gradient(180deg,#eaf3f0_0%,#f3f7f5_100%)]">
      <div className="pointer-events-none absolute -right-20 -top-24 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(15,92,82,0.12),transparent_70%)]" />
      <div className="bf-page-shell relative grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <BrandLogo />
          <p className="mt-3 max-w-sm text-[0.95rem] leading-relaxed text-[var(--bf-muted)]">
            {t("tagline")}
          </p>
        </div>
        <div className="text-sm text-[var(--bf-muted)]">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-[var(--bf-ink)]">
            {t("explore")}
          </p>
          <ul className="space-y-2.5">
            <li>
              <Link className="hover:text-[var(--bf-teal)]" href="/scholarships">
                {t("findScholarships")}
              </Link>
            </li>
            <li>
              <Link className="hover:text-[var(--bf-teal)]" href="/mentors">
                {t("findMentors")}
              </Link>
            </li>
            <li>
              <Link className="hover:text-[var(--bf-teal)]" href="/for-providers">
                {t("forProviders")}
              </Link>
            </li>
            <li>
              <Link className="hover:text-[var(--bf-teal)]" href="/joblift">
                {t("joblift")}
              </Link>
            </li>
          </ul>
        </div>
        <div className="text-sm text-[var(--bf-muted)]">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-[var(--bf-ink)]">
            {t("legal")}
          </p>
          <ul className="space-y-2.5">
            <li>
              <Link className="hover:text-[var(--bf-teal)]" href="/privacy">
                {t("privacy")}
              </Link>
            </li>
            <li>
              <Link className="hover:text-[var(--bf-teal)]" href="/terms">
                {t("terms")}
              </Link>
            </li>
            <li>
              <Link className="hover:text-[var(--bf-teal)]" href="/safeguarding">
                {t("safeguarding")}
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
