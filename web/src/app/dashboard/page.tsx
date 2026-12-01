"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  api,
  type AuthUser,
  type MatchedMentor,
  type MatchedScholarship,
} from "@/lib/api";

export default function LearnerDashboardPage() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [scholarships, setScholarships] = useState<MatchedScholarship[]>([]);
  const [mentors, setMentors] = useState<MatchedMentor[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("bf_access");
    if (!token) {
      setError("Please log in to view your dashboard.");
      return;
    }
    Promise.all([
      api.me(token),
      api.scholarshipMatches(token),
      api.mentorMatches(token),
    ])
      .then(([me, sch, ment]) => {
        setUser(me);
        setScholarships(sch.slice(0, 5));
        setMentors(ment.slice(0, 5));
      })
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : "Failed to load"),
      );
  }, []);

  if (error) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <p className="text-[var(--bf-muted)]">{error}</p>
        <Link href="/login" className="mt-4 inline-block font-semibold text-[var(--bf-teal)]">
          Log in
        </Link>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-[var(--bf-muted)]">
        Loading your hub…
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <p className="text-sm font-semibold text-[var(--bf-amber)]">Learner hub</p>
      <h1 className="mt-1 font-[family-name:var(--font-display)] text-3xl font-bold text-[var(--bf-teal-deep)]">
        Welcome back, {user.first_name || user.full_name}
      </h1>
      <p className="mt-2 text-[var(--bf-muted)]">
        Ranked scholarships and mentors from the BrightFuture matching engine.
        Scores are recommendations, not guarantees.
      </p>

      <div className="mt-10 grid gap-10 lg:grid-cols-2">
        <section>
          <h2 className="text-xl font-bold">Top scholarships</h2>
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
          <h2 className="text-xl font-bold">Top mentors</h2>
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
