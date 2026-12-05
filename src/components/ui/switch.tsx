"use client";

import { cn } from "@/lib/utils";

export function Switch({
  id,
  checked,
  onCheckedChange,
  label,
  description,
}: {
  id: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <label htmlFor={id} className="block text-sm font-medium text-ink">
          {label}
        </label>
        {description ? (
          <p className="mt-1 text-xs leading-relaxed text-body">{description}</p>
        ) : null}
      </div>

      <button
        type="button"
        id={id}
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onCheckedChange(!checked)}
        className={cn(
          "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors",
          checked
            ? "border-brand-700 bg-brand-700"
            : "border-line-strong bg-surface-2",
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "inline-block h-[18px] w-[18px] transform rounded-full bg-white shadow-soft transition-transform",
            checked ? "translate-x-[1.4rem]" : "translate-x-0.5",
          )}
        />
      </button>
    </div>
  );
}
