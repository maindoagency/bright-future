import { PageIntro } from "@/components/page-intro";

export function SimplePage({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <PageIntro title={title}>
      <div className="max-w-2xl text-[1.05rem] leading-relaxed text-[var(--bf-muted)]">
        {children}
      </div>
    </PageIntro>
  );
}
