"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { MatchBadge } from "@/components/match-badge";
import { FIELD_LABELS } from "@/lib/data";
import { matchMentors, matchScholarships, formatDeadline } from "@/lib/matching";
import { progressPercent, useLearnerState } from "@/lib/store";

export default function DashboardPage() {
  const { state, hydrated } = useLearnerState();

  const mentorMatches = useMemo(
    () => matchMentors(state.profile).slice(0, 3),
    [state.profile],
  );
  const scholarshipMatches = useMemo(
    () => matchScholarships(state.profile).slice(0, 3),
    [state.profile],
  );
  const percent = progressPercent(state.milestones);
  const nextMilestone = state.milestones.find((m) => !m.completed);

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-teal-900/60 sm:px-6">
        Loading your hub…
      </div>
    );
  }

  if (!state.profile.onboarded) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold text-teal-950">
          Set up your path first
        </h1>
        <p className="mt-3 text-teal-900/70">
          BrightFuture needs your fields and interests before it can rank mentors
          and scholarships.
        </p>
        <Button asChild className="mt-8 bg-teal-800 hover:bg-teal-900">
          <Link href="/onboard">Create learner profile</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-amber-700">Learner hub</p>
          <h1 className="mt-1 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-teal-950 sm:text-4xl">
            Welcome back, {state.profile.name.split(" ")[0]}
          </h1>
          <p className="mt-2 max-w-xl text-teal-900/70">
            {state.profile.goal ||
              "Your matches update from the fields and interests in your profile."}
          </p>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link href="/onboard">Edit profile</Link>
        </Button>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {state.profile.fields.map((f) => (
          <span
            key={f}
            className="rounded-md bg-teal-900/5 px-2 py-0.5 text-xs text-teal-900/80"
          >
            {FIELD_LABELS[f]}
          </span>
        ))}
      </div>

      <section className="mt-10 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-10">
          <div>
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold text-teal-950">
                Top mentor matches
              </h2>
              <Link
                href="/mentors"
                className="text-sm font-medium text-teal-800 hover:underline"
              >
                See all
              </Link>
            </div>
            <ul className="mt-4 divide-y divide-teal-900/10 border-y border-teal-900/10">
              {mentorMatches.map(({ item, score, reasons }) => (
                <li
                  key={item.id}
                  className="flex flex-wrap items-start justify-between gap-3 py-4"
                >
                  <div>
                    <p className="font-medium text-teal-950">{item.name}</p>
                    <p className="text-sm text-teal-900/65">
                      {item.title} · {item.organization}
                    </p>
                    <p className="mt-1 text-xs text-teal-800/75">
                      {reasons[0]}
                    </p>
                  </div>
                  <MatchBadge score={score} />
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold text-teal-950">
                Top scholarships
              </h2>
              <Link
                href="/scholarships"
                className="text-sm font-medium text-teal-800 hover:underline"
              >
                See all
              </Link>
            </div>
            <ul className="mt-4 divide-y divide-teal-900/10 border-y border-teal-900/10">
              {scholarshipMatches.map(({ item, score }) => (
                <li
                  key={item.id}
                  className="flex flex-wrap items-start justify-between gap-3 py-4"
                >
                  <div>
                    <p className="font-medium text-teal-950">{item.name}</p>
                    <p className="text-sm text-teal-900/65">
                      {item.amount} · {formatDeadline(item.deadline)}
                    </p>
                  </div>
                  <MatchBadge score={score} />
                </li>
              ))}
            </ul>
          </div>
        </div>

        <aside className="space-y-6 rounded-2xl bg-teal-950 p-6 text-teal-50">
          <div>
            <p className="text-sm text-teal-200/80">Overall progress</p>
            <p className="mt-1 font-[family-name:var(--font-display)] text-4xl font-bold">
              {percent}%
            </p>
            <Progress value={percent} className="mt-4 bg-teal-800 *:data-[slot=progress-indicator]:bg-amber-400" />
          </div>
          <div>
            <p className="text-sm text-teal-200/80">Next step</p>
            <p className="mt-1 font-medium">
              {nextMilestone?.title ?? "All milestones complete"}
            </p>
            {nextMilestone && (
              <p className="mt-1 text-sm text-teal-100/70">
                {nextMilestone.description}
              </p>
            )}
          </div>
          <dl className="grid grid-cols-3 gap-3 border-t border-teal-800 pt-4 text-center">
            <div>
              <dt className="text-xs text-teal-200/70">Mentors</dt>
              <dd className="mt-1 text-lg font-semibold">
                {state.connectedMentorIds.length}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-teal-200/70">Saved</dt>
              <dd className="mt-1 text-lg font-semibold">
                {state.savedScholarshipIds.length}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-teal-200/70">Applied</dt>
              <dd className="mt-1 text-lg font-semibold">
                {state.appliedScholarshipIds.length}
              </dd>
            </div>
          </dl>
          <Button
            asChild
            className="w-full bg-amber-500 text-teal-950 hover:bg-amber-400"
          >
            <Link href="/progress">Open progress</Link>
          </Button>
        </aside>
      </section>
    </div>
  );
}
