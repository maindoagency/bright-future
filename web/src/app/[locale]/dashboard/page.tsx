"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { LanguageSwitcher } from "@/components/language-switcher";
import { Link } from "@/i18n/navigation";
import {
  api,
  type AuthUser,
  type MatchedMentor,
  type MatchedScholarship,
} from "@/lib/api";
import { getAccessToken } from "@/lib/auth-storage";

export default function LearnerDashboardPage() {
  const t = useTranslations("dashboard");
  const locale = useLocale();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [scholarships, setScholarships] = useState<MatchedScholarship[]>([]);
  const [mentors, setMentors] = useState<MatchedMentor[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = getAccessToken();
    if (!token) {
      setError(t("pleaseLogin"));
      return;
    }
    Promise.all([
      api.me(token),
      api.scholarshipMatches(token, locale),
      api.mentorMatches(token, locale),
    ])
      .then(([me, sch, ment]) => {
        setUser(me);
        setScholarships(sch.slice(0, 5));
        setMentors(ment.slice(0, 5));
      })
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : t("pleaseLogin")),
      );
  }, [locale, t]);

  if (error) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <p className="text-[var(--bf-muted)]">{error}</p>
        <Link href="/login" className="mt-4 inline-block font-semibold text-[var(--bf-teal)]">
          {t("login")}
        </Link>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-[var(--bf-muted)]">
        {t("loading")}
      </div>
    );
  }

  return (
    <div className="bf-page-shell pb-16 pt-28 sm:pt-32">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-[var(--bf-gold)]">{t("eyebrow")}</p>
          <h1 className="mt-1 font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-tight text-[var(--bf-teal-deep)] sm:text-4xl">
            {t("welcome", { name: user.first_name || user.full_name })}
          </h1>
        </div>
        <LanguageSwitcher />
      </div>
      <p className="mt-3 max-w-2xl text-[var(--bf-muted)]">{t("intro")}</p>

      <div className="mt-10 grid gap-10 lg:grid-cols-2">
        <section>
          <h2 className="text-xl font-bold">{t("topScholarships")}</h2>
          <ul className="mt-4 divide-y divide-[var(--bf-border)] border-y border-[var(--bf-border)]">
            {scholarships.map((s) => (
              <li key={s.id} className="flex justify-between gap-3 py-4">
                <div>
                  <p className="font-semibold">{s.title}</p>
                  <p className="text-sm text-[var(--bf-muted)]">
                    {s.provider_name} · {s.amount_display}
                  </p>
                  <p className="mt-1 text-xs text-teal-800">{s.reasons[0]}</p>
                </div>
                <span className="h-fit rounded-md bg-teal-800 px-2 py-1 text-xs font-semibold text-white">
                  {s.score}%
                </span>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="text-xl font-bold">{t("topMentors")}</h2>
          <ul className="mt-4 divide-y divide-[var(--bf-border)] border-y border-[var(--bf-border)]">
            {mentors.map((m) => (
              <li key={m.id} className="flex justify-between gap-3 py-4">
                <div>
                  <p className="font-semibold">{m.name}</p>
                  <p className="text-sm text-[var(--bf-muted)]">{m.headline}</p>
                  <p className="mt-1 text-xs text-teal-800">{m.reasons[0]}</p>
                </div>
                <span className="h-fit rounded-md bg-teal-800 px-2 py-1 text-xs font-semibold text-white">
                  {m.score}%
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
