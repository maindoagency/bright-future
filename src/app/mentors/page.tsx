"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MentorCard } from "@/components/mentor-card";
import { matchMentors } from "@/lib/matching";
import { useLearnerState } from "@/lib/store";

export default function MentorsPage() {
  const {
    state,
    hydrated,
    connectMentor,
    disconnectMentor,
  } = useLearnerState();
  const [query, setQuery] = useState("");

  const matches = useMemo(() => {
    const all = matchMentors(state.profile);
    const q = query.trim().toLowerCase();
    if (!q) return all;
    return all.filter(({ item }) =>
      [item.name, item.title, item.organization, item.bio, item.location]
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  }, [state.profile, query]);

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-teal-900/60 sm:px-6">
        Loading mentors…
      </div>
    );
  }

  if (!state.profile.onboarded) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold text-teal-950">
          Profile needed for mentor matches
        </h1>
        <p className="mt-3 text-teal-900/70">
          Share your fields and interests so we can rank mentors for you.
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
        Mentors matched to you
      </h1>
      <p className="mt-2 text-teal-900/70">
        Ranked by shared fields and interests. Connect to start tracking sessions
        in Progress.
      </p>

      <div className="mt-6">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search mentors, organisations, locations…"
          className="bg-white/80"
        />
      </div>

      {matches.length === 0 ? (
        <p className="mt-10 text-sm text-teal-900/65">
          No mentors match that search. Try a broader term or edit your profile
          fields.
        </p>
      ) : (
        <div className="mt-6">
          {matches.map((match) => (
            <MentorCard
              key={match.item.id}
              match={match}
              connected={state.connectedMentorIds.includes(match.item.id)}
              onConnect={() => connectMentor(match.item.id)}
              onDisconnect={() => disconnectMentor(match.item.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
