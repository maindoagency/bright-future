export function SimplePage({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold text-[var(--bf-teal-deep)]">
        {title}
      </h1>
      <div className="prose prose-teal mt-6 max-w-none text-[var(--bf-muted)]">
        {children}
      </div>
    </div>
  );
}
