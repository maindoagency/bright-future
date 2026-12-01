import Link from "next/link";

export default function HomePage() {
  return (
    <div>
      <section className="relative overflow-hidden bg-[linear-gradient(160deg,#0b3d38_0%,#115e59_45%,#0f766e_100%)] text-white">
        <div className="relative mx-auto flex min-h-[70vh] max-w-6xl flex-col justify-end px-4 pb-16 pt-24 sm:px-6">
          <p className="font-[family-name:var(--font-display)] text-5xl font-extrabold tracking-tight sm:text-7xl">
            BrightFuture
          </p>
          <h1 className="mt-4 max-w-2xl text-xl font-medium text-teal-50 sm:text-2xl">
            One platform. More opportunities. Brighter futures.
          </h1>
          <p className="mt-3 max-w-xl text-teal-100/85">
            Match with mentors, discover scholarships you actually qualify for, and
            track your progress — web and mobile on one Django API.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/register"
              className="rounded-lg bg-[var(--bf-amber)] px-5 py-2.5 font-semibold text-[var(--bf-teal-deep)] hover:bg-amber-400"
            >
              Find a mentor
            </Link>
            <Link
              href="/scholarships"
              className="rounded-lg border border-white/30 bg-white/10 px-5 py-2.5 font-semibold hover:bg-white/20"
            >
              Discover scholarships
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold text-[var(--bf-teal-deep)]">
          How BrightFuture works
        </h2>
        <ol className="mt-8 grid gap-8 md:grid-cols-3">
          {[
            {
              n: "01",
              t: "Build your profile",
              d: "Share fields, goals and interests so matching stays honest.",
            },
            {
              n: "02",
              t: "See ranked fits",
              d: "Scholarships and mentors scored with clear reasons — not guarantees.",
            },
            {
              n: "03",
              t: "Apply and grow",
              d: "Submit applications, connect with mentors, and track milestones.",
            },
          ].map((s) => (
            <li key={s.n}>
              <p className="text-sm font-semibold text-[var(--bf-amber)]">{s.n}</p>
              <h3 className="mt-1 text-lg font-semibold">{s.t}</h3>
              <p className="mt-2 text-sm text-[var(--bf-muted)]">{s.d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-t border-[var(--bf-border)] bg-teal-950 px-4 py-16 text-teal-50 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold">
            Built for every role in the ecosystem
          </h2>
          <p className="mt-3 max-w-2xl text-teal-100/80">
            Learners, mentors, scholarship providers, institutions and platform
            admins — each with their own dashboard on the same secure APIs.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {[
              "Learners",
              "Mentors",
              "Providers",
              "Institutions",
              "Administrators",
            ].map((r) => (
              <span key={r} className="border border-teal-400/25 px-3 py-1.5 text-sm">
                {r}
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
