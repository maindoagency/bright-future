"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, type Scholarship } from "@/lib/api";

export default function ScholarshipsPage() {
  const [items, setItems] = useState<Scholarship[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .scholarships()
      .then(setItems)
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : "Could not load scholarships"),
      );
  }, []);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold text-[var(--bf-teal-deep)]">
        Find scholarships
      </h1>
      <p className="mt-2 text-[var(--bf-muted)]">
        Verified listings from the BrightFuture API. Log in for personalised match
        scores.
      </p>
      {error ? (
        <p className="mt-8 text-sm text-red-700">{error}</p>
      ) : (
        <ul className="mt-8 divide-y divide-[var(--bf-border)]">
          {items.map((s) => (
            <li key={s.id} className="py-5">
              <h2 className="text-lg font-semibold">{s.title}</h2>
              <p className="text-sm text-[var(--bf-muted)]">
                {s.provider_name} · {s.amount_display}
              </p>
              <p className="mt-2 text-sm leading-relaxed">{s.description}</p>
            </li>
          ))}
        </ul>
      )}
      <Link
        href="/register"
        className="mt-8 inline-block font-semibold text-[var(--bf-teal)]"
      >
        Create a learner account for ranked matches →
      </Link>
    </div>
  );
}
