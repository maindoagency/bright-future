"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, type MentorPublic } from "@/lib/api";

export default function MentorsPage() {
  const [items, setItems] = useState<MentorPublic[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .mentors()
      .then(setItems)
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : "Could not load mentors"),
      );
  }, []);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold text-[var(--bf-teal-deep)]">
        Find mentors
      </h1>
      <p className="mt-2 text-[var(--bf-muted)]">
        Human mentors across STEM, medicine, business and more.
      </p>
      {error ? (
        <p className="mt-8 text-sm text-red-700">{error}</p>
      ) : (
        <ul className="mt-8 divide-y divide-[var(--bf-border)]">
          {items.map((m) => (
            <li key={m.id} className="py-5">
              <h2 className="text-lg font-semibold">{m.name}</h2>
              <p className="text-sm text-[var(--bf-muted)]">
                {m.title} · {m.organisation_name} · {m.location}
              </p>
              <p className="mt-2 text-sm leading-relaxed">{m.bio}</p>
            </li>
          ))}
        </ul>
      )}
      <Link
        href="/register"
        className="mt-8 inline-block font-semibold text-[var(--bf-teal)]"
      >
        Join as a learner or mentor →
      </Link>
    </div>
  );
}
