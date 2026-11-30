"use client";

import { Button } from "@/components/ui/button";
import { FIELD_LABELS } from "@/lib/data";
import { formatDeadline } from "@/lib/matching";
import type { MatchResult, Scholarship } from "@/lib/types";
import { MatchBadge } from "./match-badge";

const DIFFICULTY_LABEL = {
  open: "Open",
  competitive: "Competitive",
  "highly-competitive": "Highly competitive",
} as const;

export function ScholarshipCard({
  match,
  saved,
  applied,
  onToggleSave,
  onApply,
}: {
  match: MatchResult<Scholarship>;
  saved: boolean;
  applied: boolean;
  onToggleSave: () => void;
  onApply: () => void;
}) {
  const { item: scholarship, score, reasons } = match;

  return (
    <article className="flex flex-col gap-4 border-b border-teal-900/10 py-6 first:pt-0 last:border-0">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-[family-name:var(--font-display)] text-lg font-semibold text-teal-950">
              {scholarship.name}
            </h3>
            <MatchBadge score={score} />
          </div>
          <p className="text-sm text-teal-900/70">{scholarship.provider}</p>
        </div>
        <div className="text-right">
          <p className="font-medium text-teal-950">{scholarship.amount}</p>
          <p className="text-xs text-teal-900/60">
            {formatDeadline(scholarship.deadline)}
          </p>
        </div>
      </div>

      <p className="text-sm leading-relaxed text-teal-950/80">
        {scholarship.description}
      </p>

      <p className="text-xs text-teal-900/65">
        <span className="font-medium text-teal-900/80">Eligibility:</span>{" "}
        {scholarship.eligibility}
      </p>

      <div className="flex flex-wrap gap-2">
        {scholarship.fields.map((f) => (
          <span
            key={f}
            className="rounded-md bg-teal-900/5 px-2 py-0.5 text-xs text-teal-900/80"
          >
            {FIELD_LABELS[f]}
          </span>
        ))}
        <span className="rounded-md bg-amber-100/80 px-2 py-0.5 text-xs text-amber-950">
          {DIFFICULTY_LABEL[scholarship.difficulty]}
        </span>
      </div>

      <ul className="space-y-1">
        {reasons.map((reason) => (
          <li key={reason} className="text-xs text-teal-800/80">
            · {reason}
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant={saved ? "secondary" : "outline"}
          onClick={onToggleSave}
        >
          {saved ? "Saved" : "Save"}
        </Button>
        {applied ? (
          <span className="inline-flex h-7 items-center px-2 text-sm font-medium text-teal-800">
            Application started
          </span>
        ) : (
          <Button
            size="sm"
            className="bg-amber-600 text-white hover:bg-amber-700"
            onClick={onApply}
          >
            Start application
          </Button>
        )}
      </div>
    </article>
  );
}
