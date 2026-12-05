"use client";

import * as React from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Progress } from "@/components/ui/progress";
import { checklistCategories, totalChecklistItems } from "@/data/safety-checklist";
import { cn } from "@/lib/utils";
import type { ChecklistCategoryId } from "@/types";

type CategoryFilter = ChecklistCategoryId | "all";

export function SafetyChecklist() {
  const [completed, setCompleted] = React.useState<Record<string, boolean>>({});
  const [filter, setFilter] = React.useState<CategoryFilter>("all");

  const toggle = (id: string, value: boolean) =>
    setCompleted((current) => ({ ...current, [id]: value }));

  const countFor = (ids: string[]) =>
    ids.filter((id) => completed[id]).length;

  const completedTotal = countFor(
    checklistCategories.flatMap((category) =>
      category.items.map((item) => item.id),
    ),
  );

  const visibleCategories =
    filter === "all"
      ? checklistCategories
      : checklistCategories.filter((category) => category.id === filter);

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="space-y-5 p-6 pt-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-base font-semibold text-ink">
                Your progress in this session
              </h2>
              <p className="text-sm leading-relaxed text-body">
                {completedTotal} of {totalChecklistItems} checks marked.
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCompleted({})}
              disabled={completedTotal === 0}
              className={cn(completedTotal === 0 && "opacity-50")}
            >
              <Icon name="RotateCcw" size={14} className="h-3.5 w-3.5" />
              Reset progress
            </Button>
          </div>

          <Progress
            value={completedTotal}
            max={totalChecklistItems}
            label={`${Math.round((completedTotal / totalChecklistItems) * 100)}% complete`}
            tone="safe"
          />

          <p className="flex items-start gap-2 rounded-xl border border-line bg-surface-2/60 p-3.5 text-xs leading-relaxed text-subtle">
            <Icon name="Info" size={14} className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            Progress is stored in this browser session only. It is not saved to
            an account, because this phase has no accounts.
          </p>
        </CardContent>
      </Card>

      <div
        role="tablist"
        aria-label="Checklist categories"
        className="flex flex-wrap gap-2"
      >
        <FilterChip
          label="All categories"
          count={`${completedTotal}/${totalChecklistItems}`}
          selected={filter === "all"}
          onClick={() => setFilter("all")}
        />
        {checklistCategories.map((category) => (
          <FilterChip
            key={category.id}
            label={category.title}
            count={`${countFor(category.items.map((item) => item.id))}/${category.items.length}`}
            selected={filter === category.id}
            onClick={() => setFilter(category.id)}
          />
        ))}
      </div>

      <div className="space-y-6">
        {visibleCategories.map((category) => {
          const categoryCompleted = countFor(
            category.items.map((item) => item.id),
          );

          return (
            <section key={category.id} className="space-y-3">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                  <Icon name={category.icon} size={18} className="h-[18px] w-[18px]" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-semibold text-ink">
                      {category.title}
                    </h2>
                    <span className="text-xs font-medium text-subtle">
                      {categoryCompleted}/{category.items.length} done
                    </span>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-body">
                    {category.description}
                  </p>
                </div>
              </div>

              <ul className="space-y-3">
                {category.items.map((item) => {
                  const isDone = Boolean(completed[item.id]);
                  return (
                    <li
                      key={item.id}
                      className={cn(
                        "flex gap-3.5 rounded-2xl border p-5 transition-colors",
                        isDone
                          ? "border-safe-100 bg-safe-50/60"
                          : "border-line bg-surface",
                      )}
                    >
                      <div className="pt-0.5">
                        <Checkbox
                          id={`check-${item.id}`}
                          checked={isDone}
                          onCheckedChange={(value) => toggle(item.id, value)}
                        />
                      </div>
                      <div className="min-w-0">
                        <label
                          htmlFor={`check-${item.id}`}
                          className={cn(
                            "cursor-pointer text-sm font-semibold",
                            isDone ? "text-safe-700" : "text-ink",
                          )}
                        >
                          {item.title}
                        </label>
                        <p className="mt-1.5 text-sm leading-relaxed text-body">
                          {item.explanation}
                        </p>
                        <p className="mt-2.5 flex items-start gap-2 rounded-lg bg-surface-2/70 p-2.5 text-xs leading-relaxed text-body">
                          <Icon
                            name="Sparkles"
                            size={13}
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-600"
                          />
                          <span>
                            <span className="font-medium text-ink">
                              Suggested:{" "}
                            </span>
                            {item.recommendation}
                          </span>
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function FilterChip({
  label,
  count,
  selected,
  onClick,
}: {
  label: string;
  count: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={selected}
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-medium transition-colors",
        selected
          ? "border-brand-600 bg-brand-800 text-white"
          : "border-line-strong bg-surface text-body hover:border-brand-300 hover:text-ink",
      )}
    >
      {label}
      <span
        className={cn(
          "rounded-full px-1.5 py-0.5 text-xs tabular-nums",
          selected ? "bg-white/15 text-white" : "bg-surface-2 text-subtle",
        )}
      >
        {count}
      </span>
    </button>
  );
}
