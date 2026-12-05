import * as React from "react";
import { cn } from "@/lib/utils";

export type BadgeTone =
  | "neutral"
  | "brand"
  | "lavender"
  | "safe"
  | "caution"
  | "critical";

const toneClasses: Record<BadgeTone, string> = {
  neutral: "bg-surface-2 text-body border-line-strong",
  brand: "bg-brand-50 text-brand-800 border-brand-100",
  lavender: "bg-lavender-100 text-brand-800 border-brand-100",
  safe: "bg-safe-50 text-safe-700 border-safe-100",
  caution: "bg-caution-50 text-caution-700 border-caution-100",
  critical: "bg-critical-50 text-critical-600 border-critical-100",
};

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

export function Badge({ className, tone = "neutral", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        toneClasses[tone],
        className,
      )}
      {...props}
    />
  );
}
