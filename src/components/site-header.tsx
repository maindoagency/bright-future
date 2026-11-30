"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useLearnerState } from "@/lib/store";

const APP_LINKS = [
  { href: "/dashboard", label: "Overview" },
  { href: "/mentors", label: "Mentors" },
  { href: "/scholarships", label: "Scholarships" },
  { href: "/progress", label: "Progress" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { state, hydrated } = useLearnerState();
  const inApp = APP_LINKS.some(
    (l) => pathname === l.href || pathname.startsWith(l.href + "/"),
  );
  const onboarded = hydrated && state.profile.onboarded;

  return (
    <header className="sticky top-0 z-40 border-b border-teal-900/10 bg-[#f4faf8]/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight text-teal-950"
        >
          BrightFuture
        </Link>

        {inApp ? (
          <nav className="hidden items-center gap-1 sm:flex">
            {APP_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-md px-3 py-1.5 text-sm transition-colors",
                  pathname === link.href
                    ? "bg-teal-900/10 font-medium text-teal-950"
                    : "text-teal-900/70 hover:bg-teal-900/5 hover:text-teal-950",
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        ) : (
          <nav className="hidden items-center gap-6 text-sm text-teal-900/70 sm:flex">
            <a href="#how" className="hover:text-teal-950">
              How it works
            </a>
            <a href="#paths" className="hover:text-teal-950">
              Paths
            </a>
          </nav>
        )}

        <div className="flex items-center gap-2">
          {onboarded ? (
            <Button asChild size="sm" className="bg-teal-800 hover:bg-teal-900">
              <Link href="/dashboard">
                {state.profile.name
                  ? `${state.profile.name.split(" ")[0]}'s hub`
                  : "Open hub"}
              </Link>
            </Button>
          ) : (
            <Button asChild size="sm" className="bg-teal-800 hover:bg-teal-900">
              <Link href="/onboard">Get matched</Link>
            </Button>
          )}
        </div>
      </div>

      {inApp && (
        <nav className="flex gap-1 overflow-x-auto border-t border-teal-900/5 px-4 py-2 sm:hidden">
          {APP_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "shrink-0 rounded-md px-3 py-1.5 text-sm",
                pathname === link.href
                  ? "bg-teal-900/10 font-medium text-teal-950"
                  : "text-teal-900/70",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
