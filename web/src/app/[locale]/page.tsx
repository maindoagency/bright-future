import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";

type Props = { params: Promise<{ locale: string }> };

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("home");
  const brand = await getTranslations();

  return (
    <div>
      <section className="relative isolate min-h-[100svh] overflow-hidden text-white">
        <Image
          src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=2400&q=80"
          alt=""
          fill
          priority
          sizes="100vw"
          className="bf-hero-media object-cover object-[center_30%]"
        />
        <div className="absolute inset-0 bg-[linear-gradient(105deg,rgba(4,28,24,0.92)_8%,rgba(7,53,47,0.72)_48%,rgba(7,53,47,0.35)_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(228,176,74,0.18),transparent_40%)]" />

        <div className="bf-page-shell relative flex min-h-[100svh] flex-col justify-end pb-16 pt-28 sm:pb-20">
          <div className="bf-animate-in mb-5 inline-flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-white/10 shadow-lg ring-1 ring-white/25 backdrop-blur">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand-mark.svg" alt="" className="h-14 w-14" />
          </div>
          <p className="bf-animate-in bf-animate-in-delay-1 font-[family-name:var(--font-display)] text-[clamp(3.2rem,9vw,6.6rem)] font-extrabold leading-[0.92] tracking-[-0.04em]">
            {brand("brand")}
          </p>
          <h1 className="bf-animate-in bf-animate-in-delay-2 mt-5 max-w-2xl text-[clamp(1.25rem,2.6vw,1.85rem)] font-medium leading-snug text-[#f3faf7]">
            {t("headline")}
          </h1>
          <p className="bf-animate-in bf-animate-in-delay-3 mt-4 max-w-xl text-[1.02rem] leading-relaxed text-white/78">
            {t("sub")}
          </p>
          <div className="bf-animate-in bf-animate-in-delay-4 mt-9 flex flex-wrap gap-3">
            <Link href="/register" className="bf-btn-primary">
              {t("ctaMentor")}
            </Link>
            <Link href="/scholarships" className="bf-btn-secondary">
              {t("ctaScholarships")}
            </Link>
          </div>
        </div>
      </section>

      <section className="bf-page-shell py-20 sm:py-24">
        <h2 className="bf-section-title font-[family-name:var(--font-display)] text-3xl font-bold text-[var(--bf-teal-deep)] sm:text-4xl">
          {t("howTitle")}
        </h2>
        <ol className="mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
          {[
            { n: "01", title: t("step1Title"), body: t("step1Body") },
            { n: "02", title: t("step2Title"), body: t("step2Body") },
            { n: "03", title: t("step3Title"), body: t("step3Body") },
          ].map((s, index) => (
            <li
              key={s.n}
              className={`bf-animate-in relative ${
                index === 0
                  ? ""
                  : index === 1
                    ? "bf-animate-in-delay-1"
                    : "bf-animate-in-delay-2"
              }`}
            >
              <p className="font-[family-name:var(--font-display)] text-5xl font-extrabold tracking-tight text-[var(--bf-teal-soft)]">
                {s.n}
              </p>
              <h3 className="mt-3 text-xl font-bold text-[var(--bf-ink)]">{s.title}</h3>
              <p className="mt-3 max-w-sm text-[0.98rem] leading-relaxed text-[var(--bf-muted)]">
                {s.body}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section className="relative overflow-hidden bg-[var(--bf-teal-deep)] px-4 py-20 text-[#eef8f4] sm:px-6 sm:py-24">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_0%_100%,rgba(228,176,74,0.16),transparent_42%),radial-gradient(circle_at_100%_0%,rgba(255,255,255,0.08),transparent_35%)]" />
        <div className="bf-page-shell relative">
          <h2 className="max-w-3xl font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight sm:text-4xl">
            {t("rolesTitle")}
          </h2>
          <p className="mt-4 max-w-2xl text-[1.05rem] leading-relaxed text-white/72">
            {t("rolesBody")}
          </p>
          <div className="mt-10 flex flex-wrap gap-x-8 gap-y-4 border-t border-white/15 pt-8">
            {[
              t("roleLearners"),
              t("roleMentors"),
              t("roleProviders"),
              t("roleInstitutions"),
              t("roleAdmins"),
            ].map((r) => (
              <span
                key={r}
                className="font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight text-white/92"
              >
                {r}
              </span>
            ))}
          </div>
          <div className="mt-10">
            <Link href="/register" className="bf-btn-primary">
              {t("ctaMentor")}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
