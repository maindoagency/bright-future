import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-[var(--bf-border)] bg-[#eef7f4]">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <p className="font-[family-name:var(--font-display)] text-lg font-bold text-[var(--bf-teal-deep)]">
            BrightFuture
          </p>
          <p className="mt-2 text-sm text-[var(--bf-muted)]">
            One platform. More opportunities. Brighter futures.
          </p>
        </div>
        <div className="text-sm text-[var(--bf-muted)]">
          <p className="font-semibold text-[var(--bf-ink)]">Explore</p>
          <ul className="mt-2 space-y-1">
            <li>
              <Link href="/scholarships">Find scholarships</Link>
            </li>
            <li>
              <Link href="/mentors">Find mentors</Link>
            </li>
            <li>
              <Link href="/for-providers">For providers</Link>
            </li>
          </ul>
        </div>
        <div className="text-sm text-[var(--bf-muted)]">
          <p className="font-semibold text-[var(--bf-ink)]">Legal</p>
          <ul className="mt-2 space-y-1">
            <li>
              <Link href="/privacy">Privacy Policy</Link>
            </li>
            <li>
              <Link href="/terms">Terms</Link>
            </li>
            <li>
              <Link href="/safeguarding">Safeguarding</Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
