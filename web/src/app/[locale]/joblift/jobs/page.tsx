"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { PageIntro } from "@/components/page-intro";
import { Link } from "@/i18n/navigation";
import { api, type JobListing } from "@/lib/api";

export default function JobLiftJobsPage() {
  const t = useTranslations("joblift");
  const locale = useLocale();
  const [items, setItems] = useState<JobListing[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .jobs(locale)
      .then(setItems)
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : "Failed to load jobs"),
      )
      .finally(() => setLoading(false));
  }, [locale]);

  return (
    <PageIntro title={t("jobsTitle")} description={t("jobsIntro")}>
      {loading ? (
        <p className="text-sm text-[var(--bf-muted)]">…</p>
      ) : null}
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      {!loading && !error && items.length === 0 ? (
        <p className="text-sm text-[var(--bf-muted)]">{t("comingSoonBadge")}</p>
      ) : null}

      <ul className="divide-y divide-[var(--bf-border)] border-y border-[var(--bf-border)]">
        {items.map((job) => (
          <li key={job.id} className="group py-7 transition hover:bg-white/50">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="max-w-2xl">
                <h2 className="text-xl font-bold tracking-tight text-[var(--bf-ink)] group-hover:text-[var(--bf-teal)]">
                  {job.title}
                </h2>
                <p className="mt-1 text-sm font-medium text-[var(--bf-muted)]">
                  {job.business_name}
                  {job.city ? ` · ${job.city}` : ""}
                  {job.country ? `, ${job.country}` : ""}
                  {job.employment_type ? ` · ${job.employment_type}` : ""}
                  {job.working_arrangement ? ` · ${job.working_arrangement}` : ""}
                </p>
                {job.salary_min || job.salary_max ? (
                  <p className="mt-1 text-sm text-[var(--bf-teal)]">
                    {[job.salary_min, job.salary_max].filter(Boolean).join(" – ")}{" "}
                    {job.currency}
                  </p>
                ) : null}
                <p className="mt-3 text-[0.98rem] leading-relaxed text-[var(--bf-muted)]">
                  {job.description}
                </p>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-10 flex flex-wrap gap-4">
        <Link href="/joblift" className="font-semibold text-[var(--bf-teal)]">
          ← {t("brand")}
        </Link>
        <Link href="/login" className="font-semibold text-[var(--bf-teal)]">
          {t("openMarketplace")} →
        </Link>
      </div>
    </PageIntro>
  );
}
