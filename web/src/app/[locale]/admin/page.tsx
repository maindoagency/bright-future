"use client";

import { useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";
import { LanguageSwitcher } from "@/components/language-switcher";
import { api, type AdminUser } from "@/lib/api";
import { getAccessToken } from "@/lib/auth-storage";

type Dashboard = {
  users_total: number;
  pending_approvals?: number;
  learners: number;
  mentors: number;
  organisations: number;
  scholarships_published: number;
  applications: number;
  mentorship_requests: number;
  active_mentorships: number;
};

type Completeness = {
  modules: Array<Record<string, string | number>>;
};

export default function AdminPage() {
  const t = useTranslations("pages");
  const tAuth = useTranslations("auth");
  const [data, setData] = useState<Dashboard | null>(null);
  const [completeness, setCompleteness] = useState<Completeness | null>(null);
  const [pending, setPending] = useState<AdminUser[]>([]);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");

  const load = useCallback(async () => {
    const token = getAccessToken();
    if (!token) {
      setError(t("adminDenied"));
      return;
    }
    const base =
      process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
      (typeof window !== "undefined"
        ? `${window.location.origin}/api/bf`
        : "http://127.0.0.1:8765");
    try {
      const [dash, comp, pendingUsers] = await Promise.all([
        fetch(`${base}/api/v1/platform-admin/dashboard/`, {
          headers: { Authorization: `Bearer ${token}` },
        }).then(async (res) => {
          if (!res.ok) throw new Error(t("adminDenied"));
          return res.json() as Promise<Dashboard>;
        }),
        fetch(`${base}/api/v1/platform-admin/translations/completeness/`, {
          headers: { Authorization: `Bearer ${token}` },
        }).then(async (res) => {
          if (!res.ok) return null;
          return res.json() as Promise<Completeness>;
        }),
        api.pendingUsers(token),
      ]);
      setData(dash);
      setCompleteness(comp);
      setPending(pendingUsers);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : t("adminDenied"));
    }
  }, [t]);

  useEffect(() => {
    void load();
  }, [load]);

  async function approve(userId: string) {
    const token = getAccessToken();
    if (!token) return;
    setActionMessage("");
    try {
      await api.approveUser(token, userId);
      setActionMessage(tAuth("approvedToast"));
      await load();
    } catch (err) {
      setActionMessage(err instanceof Error ? err.message : tAuth("googleFailed"));
    }
  }

  async function reject(userId: string) {
    const token = getAccessToken();
    if (!token) return;
    setActionMessage("");
    try {
      await api.rejectUser(token, userId);
      setActionMessage(tAuth("rejectedToast"));
      await load();
    } catch (err) {
      setActionMessage(err instanceof Error ? err.message : tAuth("googleFailed"));
    }
  }

  return (
    <div className="bf-page-shell pb-16 pt-28 sm:pt-32">
      <div className="flex items-start justify-between gap-4">
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-tight text-[var(--bf-teal-deep)] sm:text-4xl">
          {t("adminTitle")}
        </h1>
        <LanguageSwitcher />
      </div>
      {error ? <p className="mt-4 text-sm text-red-700">{error}</p> : null}
      {actionMessage ? (
        <p className="mt-4 text-sm text-[var(--bf-teal)]">{actionMessage}</p>
      ) : null}
      {data ? (
        <dl className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {Object.entries(data).map(([k, v]) => (
            <div
              key={k}
              className="rounded-xl border border-[var(--bf-border)] bg-white p-4"
            >
              <dt className="text-xs uppercase tracking-wide text-[var(--bf-muted)]">
                {k.replaceAll("_", " ")}
              </dt>
              <dd className="mt-1 text-2xl font-bold text-[var(--bf-teal-deep)]">
                {v}
              </dd>
            </div>
          ))}
        </dl>
      ) : !error ? (
        <p className="mt-6 text-[var(--bf-muted)]">{t("adminLoading")}</p>
      ) : null}

      <section className="mt-12">
        <h2 className="text-xl font-bold text-[var(--bf-teal-deep)]">
          {tAuth("pendingApprovals")}
        </h2>
        <p className="mt-2 text-sm text-[var(--bf-muted)]">
          {tAuth("pendingApprovalsHint")}
        </p>
        {pending.length === 0 ? (
          <p className="mt-4 text-sm text-[var(--bf-muted)]">{tAuth("noPending")}</p>
        ) : (
          <ul className="mt-4 divide-y divide-[var(--bf-border)] border-y border-[var(--bf-border)]">
            {pending.map((user) => (
              <li
                key={user.id}
                className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-semibold text-[var(--bf-ink)]">
                    {user.name || user.email}
                  </p>
                  <p className="text-sm text-[var(--bf-muted)]">
                    {user.email} · {user.primary_role} · {user.auth_provider}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => void approve(user.id)}
                    className="bf-btn-primary px-4 py-2 text-sm"
                  >
                    {tAuth("approve")}
                  </button>
                  <button
                    type="button"
                    onClick={() => void reject(user.id)}
                    className="rounded-full border border-[var(--bf-border)] px-4 py-2 text-sm font-semibold text-[var(--bf-ink)]"
                  >
                    {tAuth("reject")}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {completeness ? (
        <section className="mt-12">
          <h2 className="text-xl font-bold text-[var(--bf-teal-deep)]">
            Translation completeness
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--bf-border)] text-[var(--bf-muted)]">
                  <th className="py-2 pr-4">Module</th>
                  <th className="py-2 pr-4">English</th>
                  <th className="py-2 pr-4">Português</th>
                  <th className="py-2 pr-4">Español</th>
                  <th className="py-2 pr-4">Français</th>
                </tr>
              </thead>
              <tbody>
                {completeness.modules.map((row) => (
                  <tr
                    key={String(row.module)}
                    className="border-b border-[var(--bf-border)]"
                  >
                    <td className="py-2 pr-4 font-medium">{String(row.module)}</td>
                    <td className="py-2 pr-4">{row.en}%</td>
                    <td className="py-2 pr-4">{row.pt}%</td>
                    <td className="py-2 pr-4">{row.es}%</td>
                    <td className="py-2 pr-4">{row.fr}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </div>
  );
}
