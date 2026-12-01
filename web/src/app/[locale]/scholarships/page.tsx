"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { PageIntro } from "@/components/page-intro";
import { Link } from "@/i18n/navigation";
import { api, type Scholarship } from "@/lib/api";

function formatDeadline(value: string | null, locale: string): string {
  if (!value) return "";
  try {
    return new Intl.DateTimeFormat(locale, {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date(value));
  } catch {
    return value.slice(0, 10);
  }
}

export default function ScholarshipsPage() {
  const t = useTranslations("scholarships");
  const locale = useLocale();
  const [items, setItems] = useState<Scholarship[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .scholarships(locale)
      .then(setItems)
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : t("empty")),
      )
      .finally(() => setLoading(false));
  }, [locale, t]);

  return (
    <PageIntro title={t("title")} description={t("intro")}>
      {loading ? (
        <p className="text-sm text-[var(--bf-muted)]">{t("loading")}</p>
      ) : null}
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      {!loading && !error && items.length === 0 ? (
        <p className="text-sm text-[var(--bf-muted)]">{t("empty")}</p>
      ) : null}

      <ul className="divide-y divide-[var(--bf-border)] border-y border-[var(--bf-border)]">
        {items.map((s) => (
          <li key={s.id} className="group py-7 transition hover:bg-white/50">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="max-w-2xl">
                <h2 className="text-xl font-bold tracking-tight text-[var(--bf-ink)] group-hover:text-[var(--bf-teal)]">
                  {s.title}
                </h2>
                <p className="mt-1 text-sm font-medium text-[var(--bf-muted)]">
                  {s.provider_name}
                  {s.amount_display ? ` · ${s.amount_display}` : ""}
                  {s.deadline_at
                    ? ` · ${formatDeadline(s.deadline_at, locale)}`
                    : ""}
                </p>
                {s.translation_status === "fallback" ||
                s.translation_status === "missing" ? (
                  <p className="mt-2 text-xs font-medium text-amber-800">
                    {t("fallbackNote")}
                  </p>
                ) : null}
                <p className="mt-3 text-[0.98rem] leading-relaxed text-[var(--bf-muted)]">
                  {s.description}
                </p>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <Link
        href="/register"
        className="mt-10 inline-flex font-semibold text-[var(--bf-teal)] hover:text-[var(--bf-teal-deep)]"
      >
        {t("cta")}
      </Link>
    </PageIntro>
  );
}
