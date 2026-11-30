import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <div className="relative overflow-hidden">
      <section className="relative min-h-[calc(100dvh-3.5rem)]">
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_20%,#5eead4_0%,transparent_45%),radial-gradient(ellipse_at_80%_10%,#fcd34d_0%,transparent_35%),linear-gradient(160deg,#0b3d38_0%,#115e59_42%,#0f766e_70%,#134e4a_100%)]"
        />
        <div
          aria-hidden
          className="animate-drift absolute -right-16 top-24 h-72 w-72 rounded-full bg-teal-200/20 blur-3xl"
        />
        <div
          aria-hidden
          className="animate-drift absolute -left-10 bottom-10 h-64 w-64 rounded-full bg-amber-300/15 blur-3xl"
          style={{ animationDelay: "-6s" }}
        />
        <div
          aria-hidden
          className="absolute inset-0 opacity-[0.12]"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")",
          }}
        />

        <div className="relative mx-auto flex min-h-[calc(100dvh-3.5rem)] max-w-6xl flex-col justify-end px-4 pb-16 pt-24 sm:px-6 sm:pb-20">
          <p className="animate-rise font-[family-name:var(--font-display)] text-5xl font-extrabold tracking-tight text-white sm:text-7xl md:text-8xl">
            BrightFuture
          </p>
          <h1 className="animate-rise-delay mt-4 max-w-xl text-xl font-medium text-teal-50 sm:text-2xl">
            Mentors and scholarships, matched to you—and progress you can see.
          </h1>
          <p className="animate-rise-delay-2 mt-3 max-w-lg text-base text-teal-100/85">
            Stop hunting scattered lists. Tell us your path, get ranked mentors
            and funding, and track every next step in one place.
          </p>
          <div className="animate-rise-delay-2 mt-8 flex flex-wrap gap-3">
            <Button
              asChild
              size="lg"
              className="h-11 bg-amber-500 px-5 text-base text-teal-950 hover:bg-amber-400"
            >
              <Link href="/onboard">Get matched</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-11 border-white/30 bg-white/10 px-5 text-base text-white hover:bg-white/20 hover:text-white"
            >
              <Link href="/dashboard">Open learner hub</Link>
            </Button>
          </div>
        </div>
      </section>

      <section id="how" className="border-t border-teal-900/10 bg-[#f4faf8]">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-20 sm:px-6 md:grid-cols-[1.1fr_0.9fr] md:gap-16">
          <div>
            <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-teal-950 sm:text-4xl">
              One place for the opportunities that used to hide in different tabs.
            </h2>
            <p className="mt-4 max-w-md text-teal-900/75">
              BrightFuture ranks mentors and scholarships against your fields and
              interests, then turns the messy middle into a progress checklist.
            </p>
          </div>
          <ol className="space-y-8">
            {[
              {
                step: "01",
                title: "Share your path",
                body: "Fields, interests, and a clear goal—enough to match without another long form.",
              },
              {
                step: "02",
                title: "See ranked fits",
                body: "Mentors and scholarships ordered by overlap, with reasons you can trust.",
              },
              {
                step: "03",
                title: "Record progress",
                body: "Connect, save, apply, and tick milestones so nothing slips between sessions.",
              },
            ].map((item) => (
              <li key={item.step} className="flex gap-4">
                <span className="font-[family-name:var(--font-display)] text-sm font-semibold text-amber-600">
                  {item.step}
                </span>
                <div>
                  <h3 className="font-semibold text-teal-950">{item.title}</h3>
                  <p className="mt-1 text-sm text-teal-900/70">{item.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="paths" className="border-t border-teal-900/10 bg-teal-950 text-teal-50">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <h2 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight sm:text-4xl">
            Built for learners who refuse to miss the next door.
          </h2>
          <p className="mt-4 max-w-xl text-teal-100/80">
            Whether you are aiming for engineering, medicine, law, or a creative
            studio, BrightFuture keeps mentors and funding aligned with the same
            profile.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            {[
              "Engineering",
              "Medicine",
              "Technology",
              "Business",
              "Law",
              "Arts",
              "Education",
              "Science",
            ].map((field) => (
              <span
                key={field}
                className="border border-teal-400/25 px-3 py-1.5 text-sm text-teal-100/90"
              >
                {field}
              </span>
            ))}
          </div>
          <div className="mt-12">
            <Button
              asChild
              size="lg"
              className="h-11 bg-amber-500 px-5 text-teal-950 hover:bg-amber-400"
            >
              <Link href="/onboard">Start matching</Link>
            </Button>
          </div>
        </div>
      </section>

      <footer className="border-t border-teal-900/10 bg-[#eef7f4] px-4 py-8 text-center text-sm text-teal-900/60 sm:px-6">
        BrightFuture · Mentors, scholarships, and progress in one learner hub
      </footer>
    </div>
  );
}
