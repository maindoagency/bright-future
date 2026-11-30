"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { MENTORS, SCHOLARSHIPS } from "@/lib/data";
import { progressPercent, useLearnerState } from "@/lib/store";
import { cn } from "@/lib/utils";

const CATEGORY_LABEL = {
  mentor: "Mentor",
  scholarship: "Scholarship",
  application: "Application",
  personal: "Personal",
} as const;

export default function ProgressPage() {
  const { state, hydrated, toggleMilestone, resetAll } = useLearnerState();
  const percent = progressPercent(state.milestones);
  const connected = MENTORS.filter((m) =>
    state.connectedMentorIds.includes(m.id),
  );
  const applied = SCHOLARSHIPS.filter((s) =>
    state.appliedScholarshipIds.includes(s.id),
  );

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-teal-900/60 sm:px-6">
        Loading progress…
      </div>
    );
  }

  if (!state.profile.onboarded) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold text-teal-950">
          Progress starts with a profile
        </h1>
        <p className="mt-3 text-teal-900/70">
          Complete onboarding to unlock milestones and track mentor and
          scholarship activity.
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
        Your progress
      </h1>
      <p className="mt-2 text-teal-900/70">
        BrightFuture records what you connect, save, and apply for—so the path
        stays visible between sessions.
      </p>

      <div className="mt-8 rounded-2xl border border-teal-900/10 bg-white/70 p-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-sm text-teal-900/65">Completion</p>
            <p className="font-[family-name:var(--font-display)] text-4xl font-bold text-teal-950">
              {percent}%
            </p>
          </div>
          <p className="text-sm text-teal-900/65">
            {state.milestones.filter((m) => m.completed).length} of{" "}
            {state.milestones.length} milestones
          </p>
        </div>
        <Progress value={percent} className="mt-4" />
      </div>

      <section className="mt-10">
        <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold text-teal-950">
          Milestones
        </h2>
        <ul className="mt-4 space-y-3">
          {state.milestones.map((milestone) => (
            <li key={milestone.id}>
              <button
                type="button"
                onClick={() => toggleMilestone(milestone.id)}
                className={cn(
                  "flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left transition-colors",
                  milestone.completed
                    ? "border-teal-800/20 bg-teal-50"
                    : "border-teal-900/10 bg-white/70 hover:border-teal-800/30",
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border text-[10px]",
                    milestone.completed
                      ? "border-teal-800 bg-teal-800 text-white"
                      : "border-teal-900/25 text-transparent",
                  )}
                  aria-hidden
                >
                  ✓
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-teal-950">
                      {milestone.title}
                    </span>
                    <span className="rounded-md bg-teal-900/5 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-teal-900/60">
                      {CATEGORY_LABEL[milestone.category]}
                    </span>
                  </span>
                  <span className="mt-0.5 block text-sm text-teal-900/65">
                    {milestone.description}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10 grid gap-8 sm:grid-cols-2">
        <div>
          <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold text-teal-950">
            Connected mentors
          </h2>
          {connected.length === 0 ? (
            <p className="mt-2 text-sm text-teal-900/65">
              None yet.{" "}
              <Link href="/mentors" className="font-medium text-teal-800 underline">
                Browse matches
              </Link>
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {connected.map((m) => (
                <li key={m.id} className="text-sm text-teal-950">
                  {m.name}
                  <span className="text-teal-900/60"> · {m.title}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold text-teal-950">
            Applications started
          </h2>
          {applied.length === 0 ? (
            <p className="mt-2 text-sm text-teal-900/65">
              None yet.{" "}
              <Link
                href="/scholarships"
                className="font-medium text-teal-800 underline"
              >
                Open scholarships
              </Link>
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {applied.map((s) => (
                <li key={s.id} className="text-sm text-teal-950">
                  {s.name}
                  <span className="text-teal-900/60"> · {s.provider}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <div className="mt-12 border-t border-teal-900/10 pt-6">
        <Button
          variant="ghost"
          size="sm"
          className="text-teal-900/55"
          onClick={() => {
            if (
              window.confirm(
                "Reset your BrightFuture profile, matches, and progress on this device?",
              )
            ) {
              resetAll();
            }
          }}
        >
          Reset local data
        </Button>
      </div>
    </div>
  );
}
