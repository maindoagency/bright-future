"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { PageIntro } from "@/components/page-intro";
import { Link } from "@/i18n/navigation";
import { api, type MentorPublic } from "@/lib/api";

export default function MentorsPage() {
  const t = useTranslations("mentors");
  const locale = useLocale();
  const [items, setItems] = useState<MentorPublic[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .mentors(locale)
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

      <ul className="divide-y divide-[var(--bf-border)] border-y border-[var(--bf-border)]">
        {items.map((m) => (
          <li key={m.id} className="py-7">
            <h2 className="text-xl font-bold tracking-tight text-[var(--bf-ink)]">
              {m.name}
            </h2>
            <p className="mt-1 text-sm font-medium text-[var(--bf-muted)]">
              {[m.title, m.organisation_name, m.location].filter(Boolean).join(" · ")}
            </p>
            <p className="mt-3 max-w-2xl text-[0.98rem] leading-relaxed text-[var(--bf-muted)]">
              {m.bio}
            </p>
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
