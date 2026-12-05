"use client";

import * as React from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/utils";
import type { ActionPlanStep } from "@/types";

/**
 * Action plan list with local completion state.
 *
 * Ticking a step only changes this browser session. Nothing is saved to an
 * account, because Kelela Phase 1 has no accounts.
 */
export function ActionPlanList({ steps }: { steps: ActionPlanStep[] }) {
  const [completed, setCompleted] = React.useState<Record<string, boolean>>(
    () => Object.fromEntries(steps.map((step) => [step.id, step.completed])),
  );

  const doneCount = Object.values(completed).filter(Boolean).length;

  return (
    <div className="space-y-3">
      <ul className="space-y-3">
        {steps.map((step) => {
          const isDone = completed[step.id] ?? false;
          return (
            <li
              key={step.id}
              className={cn(
                "flex gap-3 rounded-xl border p-4 transition-colors",
                isDone ? "border-safe-100 bg-safe-50/70" : "border-line bg-surface",
              )}
            >
              <div className="pt-0.5">
                <Checkbox
                  id={`step-${step.id}`}
                  checked={isDone}
                  onCheckedChange={(value) =>
                    setCompleted((current) => ({ ...current, [step.id]: value }))
                  }
                />
              </div>
              <div className="min-w-0">
                <label
                  htmlFor={`step-${step.id}`}
                  className={cn(
                    "cursor-pointer text-sm font-medium",
                    isDone ? "text-safe-700" : "text-ink",
                  )}
                >
                  {step.title}
                </label>
                <p className="mt-1 text-sm leading-relaxed text-body">
                  {step.detail}
                </p>
              </div>
            </li>
          );
        })}
      </ul>

      <p className="flex items-start gap-2 text-xs leading-relaxed text-subtle">
        <Icon name="Info" size={14} className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        {doneCount} of {steps.length} steps marked in this session. Ticks are
        not saved anywhere yet — this interface is a frontend demonstration.
      </p>
    </div>
  );
}
