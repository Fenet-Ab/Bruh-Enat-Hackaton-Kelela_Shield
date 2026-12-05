import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button, type ButtonProps } from "@/components/ui/button";

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: { label: string; onClick?: () => void; href?: string } & Pick<
    ButtonProps,
    "variant"
  >;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-dashed border-line-strong bg-surface-2/60 px-6 py-14 text-center",
        className,
      )}
    >
      <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-line bg-surface text-brand-700 shadow-soft">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </span>
      <h3 className="text-base font-semibold text-ink">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-body">
        {description}
      </p>
      {action ? (
        <div className="mt-6">
          {action.href ? (
            <a
              href={action.href}
              className="inline-flex h-11 items-center justify-center rounded-full bg-brand-800 px-5 text-sm font-medium text-white shadow-soft transition-colors hover:bg-brand-700"
            >
              {action.label}
            </a>
          ) : (
            <Button variant={action.variant ?? "primary"} onClick={action.onClick}>
              {action.label}
            </Button>
          )}
        </div>
      ) : null}
    </div>
  );
}
