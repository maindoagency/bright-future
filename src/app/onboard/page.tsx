"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  FIELD_LABELS,
  GRADE_OPTIONS,
  INTEREST_LABELS,
} from "@/lib/data";
import { useLearnerState } from "@/lib/store";
import type { Field, Interest } from "@/lib/types";
import { cn } from "@/lib/utils";

function ToggleChip({
  selected,
  label,
  onClick,
}: {
  selected: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-md border px-3 py-1.5 text-sm transition-colors",
        selected
          ? "border-teal-800 bg-teal-800 text-teal-50"
          : "border-teal-900/15 bg-white/70 text-teal-900 hover:border-teal-800/40",
      )}
    >
      {label}
    </button>
  );
}

export default function OnboardPage() {
  const router = useRouter();
  const { state, hydrated, saveProfile } = useLearnerState();
  const [name, setName] = useState("");
  const [school, setSchool] = useState("");
  const [grade, setGrade] = useState("");
  const [fields, setFields] = useState<Field[]>([]);
  const [interests, setInterests] = useState<Interest[]>([]);
  const [goal, setGoal] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!hydrated) return;
    if (state.profile.onboarded) {
      setName(state.profile.name);
      setSchool(state.profile.school);
      setGrade(state.profile.grade);
      setFields(state.profile.fields);
      setInterests(state.profile.interests);
      setGoal(state.profile.goal);
    }
  }, [hydrated, state.profile]);

  function toggleField(field: Field) {
    setFields((prev) =>
      prev.includes(field) ? prev.filter((f) => f !== field) : [...prev, field],
    );
  }

  function toggleInterest(interest: Interest) {
    setInterests((prev) =>
      prev.includes(interest)
        ? prev.filter((i) => i !== interest)
        : [...prev, interest],
    );
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Add your name so mentors know who you are.");
      return;
    }
    if (fields.length === 0) {
      setError("Pick at least one field of study.");
      return;
    }
    if (interests.length === 0) {
      setError("Pick at least one interest so we can rank matches.");
      return;
    }
    saveProfile({
      name: name.trim(),
      school: school.trim(),
      grade,
      fields,
      interests,
      goal: goal.trim(),
      onboarded: true,
    });
    router.push("/dashboard");
  }

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-teal-900/60 sm:px-6">
        Loading your profile…
      </div>
    );
  }

  return (
    <div className="relative min-h-[calc(100dvh-3.5rem)] overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,#99f6e4_0%,transparent_40%),linear-gradient(180deg,#f4faf8_0%,#e7f5f0_100%)]"
      />
      <div className="relative mx-auto max-w-2xl px-4 py-12 sm:px-6 sm:py-16">
        <p className="text-sm font-medium text-amber-700">Learner profile</p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-teal-950 sm:text-4xl">
          Tell BrightFuture where you are headed.
        </h1>
        <p className="mt-3 text-teal-900/70">
          We use this once to rank mentors and scholarships—and to keep your
          progress list honest.
        </p>

        <form onSubmit={onSubmit} className="mt-10 space-y-8">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block space-y-1.5 sm:col-span-2">
              <span className="text-sm font-medium text-teal-950">Name</span>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Aisha Moeketsi"
                className="bg-white/80"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-sm font-medium text-teal-950">School</span>
              <Input
                value={school}
                onChange={(e) => setSchool(e.target.value)}
                placeholder="Optional"
                className="bg-white/80"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-sm font-medium text-teal-950">Grade</span>
              <select
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className="flex h-8 w-full rounded-lg border border-input bg-white/80 px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <option value="">Select…</option>
                {GRADE_OPTIONS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <fieldset>
            <legend className="text-sm font-medium text-teal-950">
              Fields of interest
            </legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {(Object.keys(FIELD_LABELS) as Field[]).map((field) => (
                <ToggleChip
                  key={field}
                  label={FIELD_LABELS[field]}
                  selected={fields.includes(field)}
                  onClick={() => toggleField(field)}
                />
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-sm font-medium text-teal-950">
              What help do you want?
            </legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {(Object.keys(INTEREST_LABELS) as Interest[]).map((interest) => (
                <ToggleChip
                  key={interest}
                  label={INTEREST_LABELS[interest]}
                  selected={interests.includes(interest)}
                  onClick={() => toggleInterest(interest)}
                />
              ))}
            </div>
          </fieldset>

          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-teal-950">
              Your goal this year
            </span>
            <textarea
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              rows={3}
              placeholder="e.g. Find a STEM bursary and a mentor for university applications"
              className="w-full rounded-lg border border-input bg-white/80 px-2.5 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            />
          </label>

          {error && (
            <p className="text-sm text-red-700" role="alert">
              {error}
            </p>
          )}

          <Button
            type="submit"
            size="lg"
            className="h-11 bg-teal-800 px-5 hover:bg-teal-900"
          >
            Save and see matches
          </Button>
        </form>
      </div>
    </div>
  );
}
