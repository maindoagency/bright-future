"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { api, type EarlyAccessPayload } from "@/lib/api";

export default function JobLiftPage() {
  const t = useTranslations("joblift");
  const locale = useLocale();
  const [flags, setFlags] = useState<{
    joblift_coming_soon: boolean;
    joblift_enabled: boolean;
  } | null>(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    country: "ZA",
    intent: "job_seeker" as EarlyAccessPayload["intent"],
    consent_communications: true,
  });
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const shareUrl = useMemo(() => {
    if (typeof window === "undefined") return "";
    return `${window.location.origin}/${locale}/joblift`;
  }, [locale]);

  const shareText = t("shareText");

  useEffect(() => {
    api.jobliftFlags().then(setFlags).catch(() =>
      setFlags({ joblift_coming_soon: true, joblift_enabled: false }),
    );
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setError("");
    try {
      await api.jobliftEarlyAccess({
        ...form,
        preferred_language: locale,
      });
      setStatus("done");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Failed");
    }
  }

  async function share(channel: "whatsapp" | "linkedin" | "x" | "facebook" | "email" | "native") {
    const url = shareUrl || `/${locale}/joblift`;
    const text = `${shareText} ${url}`;
    if (channel === "native" && typeof navigator !== "undefined" && navigator.share) {
      await navigator.share({ title: "JobLift", text: shareText, url });
      return;
    }
    const map: Record<string, string> = {
      whatsapp: `https://wa.me/?text=${encodeURIComponent(text)}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
      x: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(url)}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      email: `mailto:?subject=${encodeURIComponent("JobLift is on the way")}&body=${encodeURIComponent(text)}`,
    };
    window.open(map[channel], "_blank", "noopener,noreferrer");
  }

  async function copyLink() {
    const url = shareUrl || `/${locale}/joblift`;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  const showComingSoon = !flags || flags.joblift_coming_soon || !flags.joblift_enabled;

  return (
    <div>
      <section className="relative overflow-hidden bg-[linear-gradient(135deg,#062820_0%,#0f5c52_55%,#0a3d34_100%)] text-white">
        <div className="bf-page-shell relative py-28 sm:py-32">
          <p className="bf-animate-in text-sm font-semibold uppercase tracking-[0.18em] text-[var(--bf-gold-bright)]">
            {t("comingSoonBadge")}
          </p>
          <h1 className="bf-animate-in bf-animate-in-delay-1 mt-4 max-w-3xl font-[family-name:var(--font-display)] text-4xl font-extrabold tracking-tight sm:text-5xl">
            {t("comingSoonTitle")}
          </h1>
          <p className="bf-animate-in bf-animate-in-delay-2 mt-5 max-w-2xl text-lg leading-relaxed text-white/78">
            {t("comingSoonBody")}
          </p>
          <div className="bf-animate-in bf-animate-in-delay-3 mt-8 flex flex-wrap gap-3">
            <a href="#early-access" className="bf-btn-primary">
              {t("join")}
            </a>
            <Link href="/joblift/jobs" className="bf-btn-secondary">
              {t("browseJobs")}
            </Link>
          </div>
        </div>
      </section>

      <section className="bf-page-shell grid gap-10 py-16 md:grid-cols-2">
        <div>
          <h2 className="text-2xl font-bold text-[var(--bf-teal-deep)]">{t("forSeekersTitle")}</h2>
          <p className="mt-3 text-[var(--bf-muted)]">{t("forSeekersBody")}</p>
          <Link href="/joblift/for-seekers" className="mt-4 inline-block font-semibold text-[var(--bf-teal)]">
            {t("seekersPageTitle")} →
          </Link>
        </div>
        <div>
          <h2 className="text-2xl font-bold text-[var(--bf-teal-deep)]">{t("forBusinessTitle")}</h2>
          <p className="mt-3 text-[var(--bf-muted)]">{t("forBusinessBody")}</p>
          <Link href="/joblift/for-businesses" className="mt-4 inline-block font-semibold text-[var(--bf-teal)]">
            {t("businessPageTitle")} →
          </Link>
        </div>
      </section>

      <section className="border-y border-[var(--bf-border)] bg-white/60 py-16">
        <div className="bf-page-shell">
          <h2 className="bf-section-title text-3xl font-bold text-[var(--bf-teal-deep)]">
            {t("featuresTitle")}
          </h2>
          <ul className="mt-10 grid gap-6 md:grid-cols-3">
            {[t("feature1"), t("feature2"), t("feature3")].map((item) => (
              <li key={item} className="text-[var(--bf-muted)]">
                <span className="mb-3 block h-1 w-10 rounded-full bg-[var(--bf-gold)]" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {showComingSoon ? (
        <section id="early-access" className="bf-page-shell py-16">
          <div className="mx-auto max-w-xl rounded-[1.5rem] border border-[var(--bf-border)] bg-white p-8 shadow-[var(--bf-shadow)]">
            <h2 className="text-2xl font-bold text-[var(--bf-teal-deep)]">{t("earlyAccessTitle")}</h2>
            <form onSubmit={onSubmit} className="mt-6 space-y-4">
              <label className="block text-sm font-semibold">
                {t("name")}
                <input
                  required
                  className="mt-1.5 w-full rounded-xl border border-[var(--bf-border)] bg-[var(--bf-bg)] px-3.5 py-2.5"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </label>
              <label className="block text-sm font-semibold">
                {t("email")}
                <input
                  type="email"
                  required
                  className="mt-1.5 w-full rounded-xl border border-[var(--bf-border)] bg-[var(--bf-bg)] px-3.5 py-2.5"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </label>
              <label className="block text-sm font-semibold">
                {t("country")}
                <input
                  className="mt-1.5 w-full rounded-xl border border-[var(--bf-border)] bg-[var(--bf-bg)] px-3.5 py-2.5"
                  value={form.country}
                  onChange={(e) => setForm({ ...form, country: e.target.value })}
                />
              </label>
              <label className="block text-sm font-semibold">
                {t("intent")}
                <select
                  className="mt-1.5 w-full rounded-xl border border-[var(--bf-border)] bg-[var(--bf-bg)] px-3.5 py-2.5"
                  value={form.intent}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      intent: e.target.value as EarlyAccessPayload["intent"],
                    })
                  }
                >
                  <option value="job_seeker">{t("intentSeeker")}</option>
                  <option value="employer">{t("intentEmployer")}</option>
                  <option value="partner">{t("intentPartner")}</option>
                </select>
              </label>
              <label className="flex items-start gap-2 text-sm text-[var(--bf-muted)]">
                <input
                  type="checkbox"
                  checked={form.consent_communications}
                  onChange={(e) =>
                    setForm({ ...form, consent_communications: e.target.checked })
                  }
                  className="mt-1"
                />
                {t("consent")}
              </label>
              {error ? <p className="text-sm text-red-700">{error}</p> : null}
              {status === "done" ? (
                <p className="text-sm font-medium text-[var(--bf-teal)]">{t("joined")}</p>
              ) : (
                <button type="submit" className="bf-btn-primary w-full" disabled={status === "loading"}>
                  {status === "loading" ? t("joining") : t("join")}
                </button>
              )}
            </form>
          </div>
        </section>
      ) : null}

      <section className="border-t border-[var(--bf-border)] bg-[var(--bf-teal-deep)] py-14 text-white">
        <div className="bf-page-shell">
          <h2 className="text-2xl font-bold">{t("shareTitle")}</h2>
          <div className="mt-6 flex flex-wrap gap-3">
            {(
              [
                ["whatsapp", "WhatsApp"],
                ["linkedin", "LinkedIn"],
                ["x", "X"],
                ["facebook", "Facebook"],
                ["email", "Email"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => share(key)}
                className="rounded-full border border-white/25 px-4 py-2 text-sm font-semibold hover:bg-white/10"
              >
                {label}
              </button>
            ))}
            <button
              type="button"
              onClick={copyLink}
              className="rounded-full bg-white px-4 py-2 text-sm font-bold text-[var(--bf-teal-deep)]"
            >
              {copied ? t("copied") : t("copyLink")}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
