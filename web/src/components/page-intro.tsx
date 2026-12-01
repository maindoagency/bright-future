export function PageIntro({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="bf-page-shell pb-16 pt-28 sm:pt-32">
      <div className="max-w-3xl">
        <h1 className="bf-animate-in font-[family-name:var(--font-display)] text-4xl font-extrabold tracking-tight text-[var(--bf-teal-deep)] sm:text-5xl">
          {title}
        </h1>
        {description ? (
          <p className="bf-animate-in bf-animate-in-delay-1 mt-4 text-lg leading-relaxed text-[var(--bf-muted)]">
            {description}
          </p>
        ) : null}
      </div>
      <div className="bf-animate-in bf-animate-in-delay-2 mt-10">{children}</div>
    </div>
  );
}
