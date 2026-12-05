import { cn } from "@/lib/utils";
import { APP_NAME, APP_NAME_AM } from "@/lib/constants";

/**
 * Shield-inspired mark.
 * The inner arc and dot suggest a person held safely beneath a protective
 * span — a quiet reference to ActionBridge without being literal.
 */
export function KelelaMark({
  className,
  title,
  innerColor = "var(--color-surface)",
}: {
  className?: string;
  title?: string;
  innerColor?: string;
}) {
  return (
    <svg
      viewBox="0 0 32 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role={title ? "img" : "presentation"}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      className={cn("h-8 w-auto", className)}
    >
      <path
        d="M16 1.6 29.4 6.7v11.1c0 8.9-5.9 14.9-13.4 17.4C8.6 32.7 2.6 26.7 2.6 17.8V6.7Z"
        fill="currentColor"
      />
      <path
        d="M8.6 21.2c1.6-3.2 4.3-4.8 7.4-4.8s5.8 1.6 7.4 4.8"
        stroke={innerColor}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="16" cy="12.4" r="2.6" fill={innerColor} />
    </svg>
  );
}

export function KelelaLogo({
  className,
  tone = "dark",
  showAmharic = true,
  markClassName,
}: {
  className?: string;
  /** "dark" for light backgrounds, "light" for the dark sidebar. */
  tone?: "dark" | "light";
  showAmharic?: boolean;
  markClassName?: string;
}) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <KelelaMark
        className={cn(tone === "light" ? "text-white" : "text-brand-800", markClassName)}
        innerColor={tone === "light" ? "var(--color-brand-900)" : undefined}
      />
      <span className="flex min-w-0 flex-col leading-none">
        <span
          className={cn(
            "text-base font-semibold tracking-tight",
            tone === "light" ? "text-white" : "text-ink",
          )}
        >
          {APP_NAME}
        </span>
        {showAmharic ? (
          <span
            lang="am"
            className={cn(
              "font-ethiopic text-[0.7rem] tracking-wide",
              tone === "light" ? "text-brand-200" : "text-brand-600",
            )}
          >
            {APP_NAME_AM}
          </span>
        ) : null}
      </span>
    </span>
  );
}
