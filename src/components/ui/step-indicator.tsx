import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface StepItem {
  id: string;
  label: string;
}

export function StepIndicator({
  steps,
  currentIndex,
  onStepClick,
  className,
}: {
  steps: StepItem[];
  currentIndex: number;
  /** When provided, completed steps become clickable. */
  onStepClick?: (index: number) => void;
  className?: string;
}) {
  return (
    <nav aria-label="Progress" className={cn("w-full", className)}>
      <ol className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-2">
        {steps.map((step, index) => {
          const isComplete = index < currentIndex;
          const isCurrent = index === currentIndex;
          const isClickable = Boolean(onStepClick) && isComplete;

          return (
            <li key={step.id} className="flex flex-1 items-start gap-3 sm:block">
              <button
                type="button"
                disabled={!isClickable}
                onClick={() => isClickable && onStepClick?.(index)}
                aria-current={isCurrent ? "step" : undefined}
                className={cn(
                  "group flex w-full items-start gap-3 rounded-xl p-2 text-left transition-colors sm:flex-col sm:gap-2",
                  isClickable && "hover:bg-brand-50 cursor-pointer",
                  !isClickable && "cursor-default",
                )}
              >
                <span className="flex items-center gap-2">
                  <span
                    className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm font-semibold transition-colors",
                      isCurrent && "border-brand-800 bg-brand-800 text-white",
                      isComplete && "border-safe-200 bg-safe-50 text-safe-700",
                      !isCurrent &&
                        !isComplete &&
                        "border-line-strong bg-surface text-subtle",
                    )}
                  >
                    {isComplete ? (
                      <Check className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      index + 1
                    )}
                  </span>
                  <span className="hidden sm:block">
                    <span
                      className={cn(
                        "block text-xs font-semibold uppercase tracking-wide",
                        isCurrent ? "text-brand-800" : "text-subtle",
                      )}
                    >
                      Step {index + 1}
                    </span>
                  </span>
                </span>
                <span className="min-w-0">
                  <span
                    className={cn(
                      "block text-sm font-medium",
                      isCurrent ? "text-ink" : "text-body",
                    )}
                  >
                    {step.label}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
