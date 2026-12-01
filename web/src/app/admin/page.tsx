"use client";

import { useEffect, useState } from "react";

type Dashboard = {
  users_total: number;
  learners: number;
  mentors: number;
  organisations: number;
  scholarships_published: number;
  applications: number;
  mentorship_requests: number;
  active_mentorships: number;
};

export default function AdminPage() {
  const [data, setData] = useState<Dashboard | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("bf_access");
    if (!token) {
      setError("Admin login required.");
      return;
    }
    const base =
      process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
      "http://127.0.0.1:8765";
    fetch(`${base}/api/v1/platform-admin/dashboard/`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        if (!res.ok) throw new Error("Admin access denied or API unavailable");
        return res.json() as Promise<Dashboard>;
      })
      .then(setData)
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : "Failed to load"),
      );
  }, []);

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold text-[var(--bf-teal-deep)]">
        Platform administration
      </h1>
      {error ? <p className="mt-4 text-sm text-red-700">{error}</p> : null}
      {data ? (
        <dl className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {Object.entries(data).map(([k, v]) => (
            <div key={k} className="rounded-xl border border-[var(--bf-border)] bg-white p-4">
              <dt className="text-xs uppercase tracking-wide text-[var(--bf-muted)]">
                {k.replaceAll("_", " ")}
              </dt>
              <dd className="mt-1 text-2xl font-bold text-[var(--bf-teal-deep)]">{v}</dd>
            </div>
          ))}
        </dl>
      ) : !error ? (
        <p className="mt-6 text-[var(--bf-muted)]">Loading KPIs…</p>
      ) : null}
    </div>
  );
}
