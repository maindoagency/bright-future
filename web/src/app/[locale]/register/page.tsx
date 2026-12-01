"use client";

import { useLocale, useTranslations } from "next-intl";
import { FormEvent, useState } from "react";
import { GoogleAuthButton } from "@/components/google-auth-button";
import { LanguageSwitcher } from "@/components/language-switcher";
import { Link, useRouter } from "@/i18n/navigation";
import { api, type AuthResult, type RegisterPayload } from "@/lib/api";
import { setAuthSession } from "@/lib/auth-storage";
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
  const [pending, setPending] = useState("");
  const [loading, setLoading] = useState(false);

  function finish(result: AuthResult) {
    if (!result.tokens || result.user.approval_status === "pending") {
      setPending(result.detail || t("pendingApproval"));
      return;
    }
    setAuthSession({
      access: result.tokens.access,
      refresh: result.tokens.refresh,
      role: result.user.primary_role,
      locale: preferredLanguage,
    });
    router.push(
      role === "mentor"
        ? "/mentor"
        : role === "scholarship_provider"
          ? "/provider"
          : "/dashboard",
      { locale: preferredLanguage },
    );
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setPending("");
    try {
      const result = await api.register({
        ...form,
        role,
        preferred_language: preferredLanguage,
        organisation_name:
          role === "scholarship_provider" ? form.organisation_name : undefined,
      });
      finish(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  const fieldClass =
    "mt-1.5 w-full rounded-xl border border-[var(--bf-border)] bg-[var(--bf-bg)] px-3.5 py-2.5 outline-none transition focus:border-[var(--bf-teal)]";

  return (
    <div className="bf-page-shell flex min-h-[100svh] items-center justify-center py-24">
      <div className="w-full max-w-md rounded-[1.5rem] border border-[var(--bf-border)] bg-white/90 p-8 shadow-[var(--bf-shadow)] backdrop-blur">
        <div className="mb-6 flex items-center justify-between gap-3">
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-tight text-[var(--bf-teal-deep)]">
            {t("registerTitle")}
          </h1>
          <LanguageSwitcher />
        </div>
        {pending ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
            <p className="font-semibold">{t("pendingTitle")}</p>
            <p className="mt-2">{pending}</p>
            <Link href="/login" className="mt-4 inline-block font-semibold text-[var(--bf-teal)]">
              {t("signIn")} →
            </Link>
          </div>
        ) : (
          <>
            <form onSubmit={onSubmit} className="space-y-4">
              <label className="block text-sm font-semibold">
                {t("language")}
                <select
                  className={fieldClass}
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
              <label className="block text-sm font-semibold">
                {t("iAmA")}
                <select
                  className={fieldClass}
                  value={role}
                  onChange={(e) => setRole(e.target.value as RegisterPayload["role"])}
                >
                  <option value="learner">{t("learner")}</option>
                  <option value="mentor">{t("mentor")}</option>
                  <option value="scholarship_provider">{t("provider")}</option>
                </select>
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm font-semibold">
                  {t("firstName")}
                  <input
                    className={fieldClass}
                    value={form.first_name}
                    onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                  />
                </label>
                <label className="block text-sm font-semibold">
                  {t("lastName")}
                  <input
                    className={fieldClass}
                    value={form.last_name}
                    onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                  />
                </label>
              </div>
              <label className="block text-sm font-semibold">
                {t("email")}
                <input
                  type="email"
                  required
                  className={fieldClass}
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </label>
              <label className="block text-sm font-semibold">
                {t("password")}
                <input
                  type="password"
                  required
                  minLength={8}
                  className={fieldClass}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
              </label>
              {role === "scholarship_provider" ? (
                <label className="block text-sm font-semibold">
                  {t("orgName")}
                  <input
                    required
                    className={fieldClass}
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
                className="bf-btn-primary w-full disabled:opacity-60"
              >
                {loading ? t("creating") : t("createAccount")}
              </button>
            </form>
            <div className="mt-6">
              <GoogleAuthButton
                mode="register"
                role={role}
                organisationName={form.organisation_name}
                onSuccess={finish}
                onPending={setPending}
                onError={setError}
              />
            </div>
          </>
        )}
        <p className="mt-5 text-sm text-[var(--bf-muted)]">
          {t("haveAccount")}{" "}
          <Link href="/login" className="font-semibold text-[var(--bf-teal)]">
            {t("signIn")}
          </Link>
        </p>
      </div>
    </div>
  );
}
