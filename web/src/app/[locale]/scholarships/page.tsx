"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Link } from "@/i18n/navigation";
import { api, type Scholarship } from "@/lib/api";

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
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold text-[var(--bf-teal-deep)]">
        {t("title")}
      </h1>
      <p className="mt-2 text-[var(--bf-muted)]">{t("intro")}</p>
      {loading ? <p className="mt-8 text-sm text-[var(--bf-muted)]">{t("loading")}</p> : null}
      {error ? <p className="mt-8 text-sm text-red-700">{error}</p> : null}
      {!loading && !error && items.length === 0 ? (
        <p className="mt-8 text-sm text-[var(--bf-muted)]">{t("empty")}</p>
      ) : null}
      <ul className="mt-8 divide-y divide-[var(--bf-border)]">
        {items.map((s) => (
          <li key={s.id} className="py-5">
            <h2 className="text-lg font-semibold">{s.title}</h2>
            <p className="text-sm text-[var(--bf-muted)]">
              {s.provider_name} · {s.amount_display}
            </p>
            {s.translation_status === "fallback" ||
            s.translation_status === "missing" ? (
              <p className="mt-1 text-xs text-amber-800">{t("fallbackNote")}</p>
            ) : null}
            <p className="mt-2 text-sm leading-relaxed">{s.description}</p>
          </li>
        ))}
      </ul>
      <Link href="/register" className="mt-8 inline-block font-semibold text-[var(--bf-teal)]">
        {t("cta")}
      </Link>
    </div>
  );
}
