import type { LucideIcon } from "lucide-react";
import {
  AlertTriangle,
  Info,
  ShieldAlert,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type AlertTone = "info" | "note" | "caution" | "critical" | "safe";

const toneStyles: Record<
  AlertTone,
  { wrapper: string; icon: LucideIcon; iconClass: string }
> = {
  info: {
    wrapper: "border-brand-100 bg-brand-50",
    icon: Info,
    iconClass: "text-brand-700",
  },
  note: {
    wrapper: "border-line bg-surface-2",
    icon: Info,
    iconClass: "text-subtle",
  },
  caution: {
    wrapper: "border-caution-100 bg-caution-50",
    icon: AlertTriangle,
    iconClass: "text-caution-600",
  },
  critical: {
    wrapper: "border-critical-100 bg-critical-50",
    icon: TriangleAlert,
    iconClass: "text-critical-500",
  },
  safe: {
    wrapper: "border-safe-100 bg-safe-50",
    icon: ShieldCheck,
    iconClass: "text-safe-600",
  },
};

export function Alert({
  tone = "info",
  title,
  children,
  className,
}: {
  tone?: AlertTone;
  title?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const styles = toneStyles[tone];
  const Icon = styles.icon;
  return (
    <div
      className={cn(
        "flex gap-3 rounded-xl border p-4 text-sm",
        styles.wrapper,
        className,
      )}
      role="note"
    >
      <Icon
        className={cn("mt-0.5 h-[18px] w-[18px] shrink-0", styles.iconClass)}
        aria-hidden="true"
        size={18}
      />
      <div className="space-y-1">
        {title ? (
          <p className="font-semibold text-ink">{title}</p>
        ) : null}
        <div className="leading-relaxed text-body">{children}</div>
      </div>
    </div>
  );
}

/** Small inline label used for the "sample data" notice. */
export function SampleTag({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-dashed border-line-strong bg-surface-2 px-2.5 py-0.5 text-xs font-medium text-subtle",
        className,
      )}
    >
      <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
      Sample data
    </span>
  );
}
