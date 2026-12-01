import { getTranslations } from "next-intl/server";
import { PageIntro } from "@/components/page-intro";
import { Link } from "@/i18n/navigation";

export default async function JobLiftForBusinessesPage() {
  const t = await getTranslations("joblift");

  return (
    <PageIntro title={t("businessPageTitle")} description={t("forBusinessBody")}>
      <ul className="mt-2 space-y-5 text-[var(--bf-muted)]">
        <li>
          <span className="mb-2 block h-1 w-10 rounded-full bg-[var(--bf-gold)]" />
          {t("feature3")}
        </li>
        <li>
          <span className="mb-2 block h-1 w-10 rounded-full bg-[var(--bf-gold)]" />
          {t("feature1")}
        </li>
        <li>
          <span className="mb-2 block h-1 w-10 rounded-full bg-[var(--bf-gold)]" />
          {t("feature2")}
        </li>
      </ul>
      <div className="mt-10 flex flex-wrap gap-4">
        <Link href="/joblift" className="bf-btn-primary">
          {t("join")}
        </Link>
        <Link href="/joblift/jobs" className="bf-btn-secondary">
          {t("browseJobs")}
        </Link>
      </div>
    </PageIntro>
  );
}
