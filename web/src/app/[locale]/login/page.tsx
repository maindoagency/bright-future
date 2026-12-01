"use client";

import { useLocale, useTranslations } from "next-intl";
import { FormEvent, useState } from "react";
import { GoogleAuthButton } from "@/components/google-auth-button";
import { LanguageSwitcher } from "@/components/language-switcher";
import { Link, useRouter } from "@/i18n/navigation";
import { api, type AuthResult } from "@/lib/api";
import { setAuthSession } from "@/lib/auth-storage";

export default function LoginPage() {
  const t = useTranslations("auth");
  const locale = useLocale();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState("");
  const [loading, setLoading] = useState(false);

  function routeAfterAuth(result: AuthResult) {
    if (!result.tokens) {
      setPending(result.detail || t("pendingApproval"));
      return;
    }
    setAuthSession({
      access: result.tokens.access,
      refresh: result.tokens.refresh,
      role: result.user.primary_role,
      locale: result.user.preferred_language || locale,
    });
    if (result.user.primary_role === "platform_super_admin") {
      router.push("/admin");
    } else if (result.user.primary_role === "mentor") {
      router.push("/mentor");
    } else if (result.user.primary_role === "scholarship_provider") {
      router.push("/provider");
    } else {
      router.push("/dashboard");
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setPending("");
    try {
      const result = await api.login(email, password);
      if (result.user.preferred_language && result.user.preferred_language !== locale && result.tokens) {
        await api.setLanguage(result.tokens.access, locale);
      }
      routeAfterAuth(result);
    } catch (err) {
      const payload =
        err && typeof err === "object" && "payload" in err
          ? (err as { payload?: { detail?: string; approval_status?: string } }).payload
          : undefined;
      if (payload?.approval_status === "pending") {
        setPending(payload.detail || t("pendingApproval"));
      } else {
        setError(err instanceof Error ? err.message : "Login failed");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bf-page-shell flex min-h-[100svh] items-center justify-center py-24">
      <div className="w-full max-w-md rounded-[1.5rem] border border-[var(--bf-border)] bg-white/90 p-8 shadow-[var(--bf-shadow)] backdrop-blur">
        <div className="mb-6 flex items-center justify-between gap-3">
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-tight text-[var(--bf-teal-deep)]">
            {t("loginTitle")}
          </h1>
          <LanguageSwitcher />
        </div>
        <p className="text-sm text-[var(--bf-muted)]">{t("loginHint")}</p>
        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          <label className="block text-sm font-semibold">
            {t("email")}
            <input
              className="mt-1.5 w-full rounded-xl border border-[var(--bf-border)] bg-[var(--bf-bg)] px-3.5 py-2.5 outline-none transition focus:border-[var(--bf-teal)]"
              type="email"
              name="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
          <label className="block text-sm font-semibold">
            {t("password")}
            <input
              className="mt-1.5 w-full rounded-xl border border-[var(--bf-border)] bg-[var(--bf-bg)] px-3.5 py-2.5 outline-none transition focus:border-[var(--bf-teal)]"
              type="password"
              name="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>
          {error ? <p className="text-sm text-red-700">{error}</p> : null}
          {pending ? <p className="text-sm text-amber-800">{pending}</p> : null}
          <button
            type="submit"
            disabled={loading}
            className="bf-btn-primary w-full disabled:opacity-60"
          >
            {loading ? t("signingIn") : t("signIn")}
          </button>
        </form>
        <div className="mt-6">
          <GoogleAuthButton
            mode="login"
            onSuccess={routeAfterAuth}
            onPending={setPending}
            onError={setError}
          />
        </div>
        <p className="mt-5 text-sm text-[var(--bf-muted)]">
          {t("noAccount")}{" "}
          <Link href="/register" className="font-semibold text-[var(--bf-teal)]">
            {t("registerLink")}
          </Link>
        </p>
      </div>
    </div>
  );
}
