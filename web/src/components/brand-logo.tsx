export function BrandLogo({
  variant = "full",
  className = "",
  light = false,
}: {
  variant?: "full" | "mark";
  className?: string;
  light?: boolean;
}) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/brand-mark.svg"
        alt=""
        width={32}
        height={32}
        className="h-8 w-8 rounded-[0.55rem] shadow-sm"
      />
      {variant === "full" ? (
        <span
          className={`font-[family-name:var(--font-display)] text-xl font-extrabold tracking-tight ${
            light ? "text-white" : "text-[var(--bf-teal-deep)]"
          }`}
        >
          BrightFuture
        </span>
      ) : null}
    </span>
  );
}
