"use client";

import { useLocale, useTranslations } from "next-intl";
import { FormEvent, useState } from "react";
import { LanguageSwitcher } from "@/components/language-switcher";
import { Link, useRouter } from "@/i18n/navigation";
import { api } from "@/lib/api";

export default function LoginPage() {
  const t = useTranslations("auth");
  const locale = useLocale();
  const router = useRouter();
  const [email, setEmail] = useState("learner@brightfuture.local");
  const [password, setPassword] = useState("Learner123!");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const result = await api.login(email, password);
      localStorage.setItem("bf_access", result.tokens.access);
      localStorage.setItem("bf_refresh", result.tokens.refresh);
      localStorage.setItem("bf_role", result.user.primary_role);
      const preferred = result.user.preferred_language || locale;
      localStorage.setItem("bf_locale", preferred);
      if (result.user.preferred_language && result.user.preferred_language !== locale) {
        await api.setLanguage(result.tokens.access, locale);
      }
      if (result.user.primary_role === "platform_super_admin") {
        router.push("/admin");
      } else if (result.user.primary_role === "mentor") {
        router.push("/mentor");
      } else if (result.user.primary_role === "scholarship_provider") {
        router.push("/provider");
      } else {
        router.push("/dashboard");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="mb-4 flex justify-end">
        <LanguageSwitcher />
      </div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold text-[var(--bf-teal-deep)]">
        {t("loginTitle")}
      </h1>
      <p className="mt-2 text-sm text-[var(--bf-muted)]">{t("loginHint")}</p>
      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <label className="block text-sm font-medium">
          {t("email")}
          <input
            className="mt-1 w-full rounded-lg border border-[var(--bf-border)] bg-white px-3 py-2"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        <label className="block text-sm font-medium">
          {t("password")}
          <input
            className="mt-1 w-full rounded-lg border border-[var(--bf-border)] bg-white px-3 py-2"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-[var(--bf-teal)] py-2.5 font-semibold text-white hover:bg-teal-900 disabled:opacity-60"
        >
          {loading ? t("signingIn") : t("signIn")}
        </button>
      </form>
      <p className="mt-4 text-sm text-[var(--bf-muted)]">
        {t("noAccount")}{" "}
        <Link href="/register" className="font-semibold text-[var(--bf-teal)]">
          {t("registerLink")}
        </Link>
      </p>
    </div>
  );
}
