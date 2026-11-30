"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScholarshipCard } from "@/components/scholarship-card";
import { matchScholarships } from "@/lib/matching";
import { useLearnerState } from "@/lib/store";

export default function ScholarshipsPage() {
  const {
    state,
    hydrated,
    toggleSaveScholarship,
    markApplied,
  } = useLearnerState();
  const [query, setQuery] = useState("");
  const [savedOnly, setSavedOnly] = useState(false);

  const matches = useMemo(() => {
    let all = matchScholarships(state.profile);
    if (savedOnly) {
      all = all.filter(({ item }) =>
        state.savedScholarshipIds.includes(item.id),
      );
    }
    const q = query.trim().toLowerCase();
    if (!q) return all;
    return all.filter(({ item }) =>
      [item.name, item.provider, item.description, item.eligibility]
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  }, [
    state.profile,
    state.savedScholarshipIds,
    query,
    savedOnly,
  ]);

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-teal-900/60 sm:px-6">
        Loading scholarships…
      </div>
    );
  }

  if (!state.profile.onboarded) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold text-teal-950">
          Profile needed for scholarship matches
        </h1>
        <p className="mt-3 text-teal-900/70">
          Share your fields and interests so funding options can be ranked for
          you.
        </p>
        <Button asChild className="mt-8 bg-teal-800 hover:bg-teal-900">
          <Link href="/onboard">Create learner profile</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-teal-950 sm:text-4xl">
        Scholarships matched to you
      </h1>
      <p className="mt-2 text-teal-900/70">
        Save options you want to chase and mark applications when you start them.
        Deadlines stay visible so nothing slips.
      </p>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search scholarships or providers…"
          className="bg-white/80"
        />
        <Button
          type="button"
          variant={savedOnly ? "secondary" : "outline"}
          size="sm"
          className="shrink-0"
          onClick={() => setSavedOnly((v) => !v)}
        >
          {savedOnly ? "Showing saved" : "Saved only"}
        </Button>
      </div>

      {matches.length === 0 ? (
        <p className="mt-10 text-sm text-teal-900/65">
          {savedOnly
            ? "No saved scholarships yet. Save a few from the full list."
            : "No scholarships match that search. Try editing your profile fields."}
        </p>
      ) : (
        <div className="mt-6">
          {matches.map((match) => (
            <ScholarshipCard
              key={match.item.id}
              match={match}
              saved={state.savedScholarshipIds.includes(match.item.id)}
              applied={state.appliedScholarshipIds.includes(match.item.id)}
              onToggleSave={() => toggleSaveScholarship(match.item.id)}
              onApply={() => markApplied(match.item.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
