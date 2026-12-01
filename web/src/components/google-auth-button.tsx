"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { api, type AuthResult, type RegisterPayload } from "@/lib/api";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: Record<string, unknown>) => void;
          renderButton: (el: HTMLElement, config: Record<string, unknown>) => void;
          prompt: () => void;
        };
      };
    };
  }
}

type Props = {
  mode: "login" | "register";
  role?: RegisterPayload["role"];
  organisationName?: string;
  onSuccess: (result: AuthResult) => void;
  onPending: (message: string) => void;
  onError: (message: string) => void;
};

export function GoogleAuthButton({
  mode,
  role = "learner",
  organisationName = "",
  onSuccess,
  onPending,
  onError,
}: Props) {
  const t = useTranslations("auth");
  const locale = useLocale();
  const [config, setConfig] = useState<{
    enabled: boolean;
    client_id: string;
    mock_allowed: boolean;
  } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.googleConfig().then(setConfig).catch(() =>
      setConfig({ enabled: false, client_id: "", mock_allowed: true }),
    );
  }, []);

  useEffect(() => {
    if (!config?.client_id) return;
    const existing = document.getElementById("google-gsi");
    if (existing) {
      initButton(config.client_id);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.id = "google-gsi";
    script.onload = () => initButton(config.client_id);
    document.body.appendChild(script);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config?.client_id, role, organisationName, locale]);

  async function exchange(idToken: string) {
    setBusy(true);
    try {
      const result = await api.googleAuth({
        id_token: idToken,
        role: mode === "register" ? role : undefined,
        preferred_language: locale as RegisterPayload["preferred_language"],
        organisation_name: organisationName || undefined,
      });
      if (!result.tokens || result.user.approval_status === "pending") {
        onPending(result.detail || t("pendingApproval"));
        return;
      }
      onSuccess(result);
    } catch (err) {
      const payload =
        err && typeof err === "object" && "payload" in err
          ? (err as { payload?: { detail?: string; approval_status?: string } }).payload
          : undefined;
      if (payload?.approval_status === "pending") {
        onPending(payload.detail || t("pendingApproval"));
        return;
      }
      onError(err instanceof Error ? err.message : t("googleFailed"));
    } finally {
      setBusy(false);
    }
  }

  function initButton(clientId: string) {
    const el = document.getElementById("google-btn-slot");
    if (!el || !window.google?.accounts?.id) return;
    el.innerHTML = "";
    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: (response: { credential: string }) => {
        void exchange(response.credential);
      },
    });
    window.google.accounts.id.renderButton(el, {
      theme: "outline",
      size: "large",
      shape: "pill",
      width: 320,
      text: mode === "register" ? "signup_with" : "signin_with",
    });
  }

  async function mockContinue() {
      const stamp = Date.now();
    const email = `google.user.${stamp}@example.com`;
    await exchange(`mock:${email}:Google:User`);
  }

  if (!config) {
    return <p className="text-sm text-[var(--bf-muted)]">{t("googleLoading")}</p>;
  }

  if (!config.enabled && !config.mock_allowed) {
    return null;
  }

  return (
    <div className="space-y-3">
      <div className="relative flex items-center gap-3 text-xs uppercase tracking-[0.14em] text-[var(--bf-muted)]">
        <span className="h-px flex-1 bg-[var(--bf-border)]" />
        {t("orContinueWith")}
        <span className="h-px flex-1 bg-[var(--bf-border)]" />
      </div>
      {config.client_id ? (
        <div id="google-btn-slot" className="flex justify-center" />
      ) : null}
      {config.mock_allowed && !config.client_id ? (
        <button
          type="button"
          disabled={busy}
          onClick={() => void mockContinue()}
          className="flex w-full items-center justify-center gap-2 rounded-full border border-[var(--bf-border)] bg-white px-4 py-2.5 text-sm font-semibold text-[var(--bf-ink)] hover:bg-[var(--bf-bg)] disabled:opacity-60"
        >
          {busy ? t("googleWorking") : t("continueWithGoogle")}
        </button>
      ) : null}
    </div>
  );
}
