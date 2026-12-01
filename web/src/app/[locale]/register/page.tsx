"use client";

import { useLocale, useTranslations } from "next-intl";
import { FormEvent, useState } from "react";
import { LanguageSwitcher } from "@/components/language-switcher";
import { Link, useRouter } from "@/i18n/navigation";
import { api, type RegisterPayload } from "@/lib/api";
import { routing, type AppLocale } from "@/i18n/routing";

export default function RegisterPage() {
  const t = useTranslations("auth");
  const tLang = useTranslations("language");
  const locale = useLocale() as AppLocale;
  const router = useRouter();
  const [role, setRole] = useState<RegisterPayload["role"]>("learner");
  const [preferredLanguage, setPreferredLanguage] = useState<AppLocale>(locale);
  const [form, setForm] = useState({
    email: "",
    password: "",
    first_name: "",
    last_name: "",
    organisation_name: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const result = await api.register({
        ...form,
        role,
        preferred_language: preferredLanguage,
        organisation_name:
          role === "scholarship_provider" ? form.organisation_name : undefined,
      });
      localStorage.setItem("bf_access", result.tokens.access);
      localStorage.setItem("bf_refresh", result.tokens.refresh);
      localStorage.setItem("bf_role", result.user.primary_role);
      localStorage.setItem("bf_locale", preferredLanguage);
      router.push(
        role === "mentor"
          ? "/mentor"
          : role === "scholarship_provider"
            ? "/provider"
            : "/dashboard",
        { locale: preferredLanguage },
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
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
        {t("registerTitle")}
      </h1>
      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <label className="block text-sm font-medium">
          {t("language")}
          <select
            className="mt-1 w-full rounded-lg border border-[var(--bf-border)] bg-white px-3 py-2"
            value={preferredLanguage}
            onChange={(e) => setPreferredLanguage(e.target.value as AppLocale)}
          >
            {routing.locales.map((code) => (
              <option key={code} value={code}>
                {tLang(code)}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium">
          {t("iAmA")}
          <select
            className="mt-1 w-full rounded-lg border border-[var(--bf-border)] bg-white px-3 py-2"
            value={role}
            onChange={(e) => setRole(e.target.value as RegisterPayload["role"])}
          >
            <option value="learner">{t("learner")}</option>
            <option value="mentor">{t("mentor")}</option>
            <option value="scholarship_provider">{t("provider")}</option>
          </select>
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium">
            {t("firstName")}
            <input
              className="mt-1 w-full rounded-lg border border-[var(--bf-border)] bg-white px-3 py-2"
              value={form.first_name}
              onChange={(e) => setForm({ ...form, first_name: e.target.value })}
            />
          </label>
          <label className="block text-sm font-medium">
            {t("lastName")}
            <input
              className="mt-1 w-full rounded-lg border border-[var(--bf-border)] bg-white px-3 py-2"
              value={form.last_name}
              onChange={(e) => setForm({ ...form, last_name: e.target.value })}
            />
          </label>
        </div>
        <label className="block text-sm font-medium">
          {t("email")}
          <input
            type="email"
            required
            className="mt-1 w-full rounded-lg border border-[var(--bf-border)] bg-white px-3 py-2"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </label>
        <label className="block text-sm font-medium">
          {t("password")}
          <input
            type="password"
            required
            minLength={8}
            className="mt-1 w-full rounded-lg border border-[var(--bf-border)] bg-white px-3 py-2"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </label>
        {role === "scholarship_provider" ? (
          <label className="block text-sm font-medium">
            {t("orgName")}
            <input
              required
              className="mt-1 w-full rounded-lg border border-[var(--bf-border)] bg-white px-3 py-2"
              value={form.organisation_name}
              onChange={(e) =>
                setForm({ ...form, organisation_name: e.target.value })
              }
            />
          </label>
        ) : null}
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-[var(--bf-teal)] py-2.5 font-semibold text-white hover:bg-teal-900 disabled:opacity-60"
        >
          {loading ? t("creating") : t("createAccount")}
        </button>
      </form>
      <p className="mt-4 text-sm text-[var(--bf-muted)]">
        {t("haveAccount")}{" "}
        <Link href="/login" className="font-semibold text-[var(--bf-teal)]">
          {t("signIn")}
        </Link>
      </p>
    </div>
  );
}
