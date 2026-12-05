"use client";

import { Icon } from "@/components/ui/icon";
import { situationOptions } from "@/data/actionbridge";
import { cn } from "@/lib/utils";
import type { SituationId } from "@/types";

export function StepSituation({
  value,
  onChange,
}: {
  value: SituationId | null;
  onChange: (id: SituationId) => void;
}) {
  return (
    <fieldset className="space-y-5">
      <legend className="sr-only">Choose the situation</legend>

      <div className="space-y-1.5">
        <h2 className="text-lg font-semibold tracking-tight text-ink">
          Which of these is closest to what is happening?
        </h2>
        <p className="text-sm leading-relaxed text-body">
          Pick the one that feels most accurate. You are not committing to a
          label — you can go back and change it.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {situationOptions.map((option) => {
          const selected = value === option.id;
          return (
            <label
              key={option.id}
              className={cn(
                "flex cursor-pointer gap-3.5 rounded-2xl border p-4 transition-colors",
                "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-300 has-[:focus-visible]:ring-offset-2",
                selected
                  ? "border-brand-500 bg-brand-50"
                  : "border-line bg-surface hover:border-brand-300 hover:bg-brand-50/40",
              )}
            >
              <input
                type="radio"
                name="situation"
                value={option.id}
                checked={selected}
                onChange={() => onChange(option.id)}
                className="sr-only"
              />
              <span
                className={cn(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors",
                  selected
                    ? "bg-brand-800 text-white"
                    : "bg-surface-2 text-brand-700",
                )}
              >
                <Icon name={option.icon} size={18} className="h-[18px] w-[18px]" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-ink">
                  {option.title}
                </span>
                <span className="mt-1 block text-xs leading-relaxed text-body">
                  {option.description}
                </span>
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  "mt-1 ml-auto flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
                  selected
                    ? "border-brand-700 bg-brand-700 text-white"
                    : "border-line-strong",
                )}
              >
                {selected ? (
                  <Icon name="Check" size={11} className="h-3 w-3" />
                ) : null}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
