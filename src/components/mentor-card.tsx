"use client";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { FIELD_LABELS } from "@/lib/data";
import type { MatchResult, Mentor } from "@/lib/types";
import { MatchBadge } from "./match-badge";

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function MentorCard({
  match,
  connected,
  onConnect,
  onDisconnect,
}: {
  match: MatchResult<Mentor>;
  connected: boolean;
  onConnect: () => void;
  onDisconnect: () => void;
}) {
  const { item: mentor, score, reasons } = match;

  return (
    <article className="group flex flex-col gap-4 border-b border-teal-900/10 py-6 first:pt-0 last:border-0">
      <div className="flex items-start gap-4">
        <Avatar className="size-12 border border-teal-900/10 bg-teal-100 text-teal-900">
          <AvatarFallback className="bg-teal-100 font-medium text-teal-900">
            {initials(mentor.name)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-[family-name:var(--font-display)] text-lg font-semibold text-teal-950">
              {mentor.name}
            </h3>
            <MatchBadge score={score} />
          </div>
          <p className="text-sm text-teal-900/70">
            {mentor.title} · {mentor.organization}
          </p>
          <p className="mt-1 text-xs text-teal-900/55">
            {mentor.location} · {mentor.sessionsCompleted} sessions ·{" "}
            {mentor.availability}
          </p>
        </div>
      </div>

      <p className="text-sm leading-relaxed text-teal-950/80">{mentor.bio}</p>

      <div className="flex flex-wrap gap-2">
        {mentor.fields.map((f) => (
          <span
            key={f}
            className="rounded-md bg-teal-900/5 px-2 py-0.5 text-xs text-teal-900/80"
          >
            {FIELD_LABELS[f]}
          </span>
        ))}
      </div>

      <ul className="space-y-1">
        {reasons.map((reason) => (
          <li key={reason} className="text-xs text-teal-800/80">
            · {reason}
          </li>
        ))}
      </ul>

      <div>
        {connected ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium text-teal-800">Connected</span>
            <Button variant="ghost" size="sm" onClick={onDisconnect}>
              Disconnect
            </Button>
          </div>
        ) : (
          <Button
            size="sm"
            className="bg-teal-800 hover:bg-teal-900"
            onClick={onConnect}
          >
            Connect with mentor
          </Button>
        )}
      </div>
    </article>
  );
}
