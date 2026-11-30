import { FIELD_LABELS, INTEREST_LABELS, MENTORS, SCHOLARSHIPS } from "./data";
import type {
  LearnerProfile,
  MatchResult,
  Mentor,
  Scholarship,
} from "./types";

function overlapScore(
  learnerValues: string[],
  itemValues: string[],
  weight: number,
): { score: number; matches: string[] } {
  const matches = learnerValues.filter((v) => itemValues.includes(v));
  if (learnerValues.length === 0) return { score: 0, matches: [] };
  return {
    score: (matches.length / learnerValues.length) * weight,
    matches,
  };
}

export function matchMentors(profile: LearnerProfile): MatchResult<Mentor>[] {
  return MENTORS.map((mentor) => {
    const field = overlapScore(profile.fields, mentor.fields, 55);
    const interest = overlapScore(profile.interests, mentor.interests, 45);
    const score = Math.round(field.score + interest.score);
    const reasons: string[] = [];

    if (field.matches.length) {
      reasons.push(
        `Shared fields: ${field.matches.map((f) => FIELD_LABELS[f as keyof typeof FIELD_LABELS]).join(", ")}`,
      );
    }
    if (interest.matches.length) {
      reasons.push(
        `Aligned on ${interest.matches
          .map((i) => INTEREST_LABELS[i as keyof typeof INTEREST_LABELS])
          .join(", ")}`,
      );
    }
    if (!reasons.length) {
      reasons.push("Broad mentoring availability");
    }

    return { item: mentor, score, reasons };
  })
    .filter((m) => m.score > 0 || profile.fields.length === 0)
    .sort((a, b) => b.score - a.score);
}

export function matchScholarships(
  profile: LearnerProfile,
): MatchResult<Scholarship>[] {
  return SCHOLARSHIPS.map((scholarship) => {
    const field = overlapScore(profile.fields, scholarship.fields, 60);
    const interest = overlapScore(profile.interests, scholarship.interests, 40);
    const score = Math.round(field.score + interest.score);
    const reasons: string[] = [];

    if (field.matches.length) {
      reasons.push(
        `Fits ${field.matches.map((f) => FIELD_LABELS[f as keyof typeof FIELD_LABELS]).join(", ")}`,
      );
    }
    if (interest.matches.length) {
      reasons.push(
        `Supports ${interest.matches
          .map((i) => INTEREST_LABELS[i as keyof typeof INTEREST_LABELS])
          .join(", ")}`,
      );
    }
    if (!reasons.length) {
      reasons.push("Open to a wide range of learners");
    }

    return { item: scholarship, score, reasons };
  })
    .filter((m) => m.score > 0 || profile.fields.length === 0)
    .sort((a, b) => b.score - a.score);
}

export function daysUntil(deadline: string): number {
  const now = new Date();
  const target = new Date(deadline + "T23:59:59");
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export function formatDeadline(deadline: string): string {
  const days = daysUntil(deadline);
  const formatted = new Date(deadline + "T12:00:00").toLocaleDateString(
    "en-ZA",
    { day: "numeric", month: "short", year: "numeric" },
  );
  if (days < 0) return `Closed · was ${formatted}`;
  if (days === 0) return `Due today · ${formatted}`;
  if (days <= 30) return `${days} days left · ${formatted}`;
  return formatted;
}
