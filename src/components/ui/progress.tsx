import { cn } from "@/lib/utils";

export function Progress({
  value,
  max = 100,
  label,
  className,
  tone = "brand",
}: {
  value: number;
  max?: number;
  label?: string;
  className?: string;
  tone?: "brand" | "safe";
}) {
  const percentage = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;

  return (
    <div className={cn("space-y-2", className)}>
      <div
        className="h-2 w-full overflow-hidden rounded-full bg-surface-2"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-label={label ?? "Progress"}
      >
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-300 ease-out",
            tone === "safe" ? "bg-safe-500" : "bg-brand-600",
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {label ? <p className="text-xs text-subtle">{label}</p> : null}
    </div>
  );
}
