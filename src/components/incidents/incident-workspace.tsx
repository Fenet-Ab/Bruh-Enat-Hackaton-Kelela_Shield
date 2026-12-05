"use client";

import * as React from "react";
import { FolderLock, Search } from "lucide-react";
import { IncidentCard } from "@/components/incidents/incident-card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, Label, Select } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import {
  INCIDENT_CATEGORY_LABELS,
  INCIDENT_STATUS_LABELS,
} from "@/lib/constants";
import { pluralise } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Incident, IncidentCategory, IncidentStatus } from "@/types";

type StatusFilter = IncidentStatus | "all";
type CategoryFilter = IncidentCategory | "all";

const statusFilters: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All statuses" },
  ...(Object.keys(INCIDENT_STATUS_LABELS) as IncidentStatus[]).map((status) => ({
    value: status as StatusFilter,
    label: INCIDENT_STATUS_LABELS[status],
  })),
];

export function IncidentWorkspace({ incidents }: { incidents: Incident[] }) {
  const [query, setQuery] = React.useState("");
  const [status, setStatus] = React.useState<StatusFilter>("all");
  const [category, setCategory] = React.useState<CategoryFilter>("all");

  const filtered = React.useMemo(() => {
    const needle = query.trim().toLowerCase();

    return incidents.filter((incident) => {
      const matchesQuery =
        needle.length === 0 ||
        incident.title.toLowerCase().includes(needle) ||
        incident.summary.toLowerCase().includes(needle) ||
        incident.reference.toLowerCase().includes(needle) ||
        (incident.platform?.toLowerCase().includes(needle) ?? false);

      const matchesStatus = status === "all" || incident.status === status;
      const matchesCategory =
        category === "all" || incident.category === category;

      return matchesQuery && matchesStatus && matchesCategory;
    });
  }, [incidents, query, status, category]);

  const hasFilters = query.trim().length > 0 || status !== "all" || category !== "all";

  const clearFilters = () => {
    setQuery("");
    setStatus("all");
    setCategory("all");
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4 rounded-2xl border border-line bg-surface p-5 shadow-soft">
        <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr_1fr]">
          <div className="space-y-2">
            <Label htmlFor="incident-search">Search records</Label>
            <div className="relative">
              <Icon
                name="Search"
                size={16}
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-subtle"
              />
              <Input
                id="incident-search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by title, summary, platform or reference"
                className="pl-10"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="incident-status">Status</Label>
            <Select
              id="incident-status"
              value={status}
              onChange={(event) =>
                setStatus(event.target.value as StatusFilter)
              }
            >
              {statusFilters.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="incident-category">Category</Label>
            <Select
              id="incident-category"
              value={category}
              onChange={(event) =>
                setCategory(event.target.value as CategoryFilter)
              }
            >
              <option value="all">All categories</option>
              {(Object.keys(INCIDENT_CATEGORY_LABELS) as IncidentCategory[]).map(
                (value) => (
                  <option key={value} value={value}>
                    {INCIDENT_CATEGORY_LABELS[value]}
                  </option>
                ),
              )}
            </Select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
          <p
            className="text-sm text-subtle"
            role="status"
            aria-live="polite"
          >
            {pluralise(filtered.length, "record")} shown
            {hasFilters ? " after filtering" : ""}
          </p>
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            disabled={!hasFilters}
            className={cn(!hasFilters && "opacity-50")}
          >
            <Icon name="RotateCcw" size={14} className="h-3.5 w-3.5" />
            Clear filters
          </Button>
        </div>
      </div>

      {filtered.length > 0 ? (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((incident) => (
            <li key={incident.id}>
              <IncidentCard incident={incident} />
            </li>
          ))}
        </ul>
      ) : hasFilters ? (
        <EmptyState
          icon={Search}
          title="No records match your filters"
          description="Try a different search term, or clear the filters to see all demonstration records."
          action={{ label: "Clear filters", onClick: clearFilters, variant: "outline" }}
        />
      ) : (
        <EmptyState
          icon={FolderLock}
          title="No incident records yet"
          description="Kelela does not create records on your behalf. If you decide to keep one, it will appear here with its timeline, notes, and action plan."
          action={{ label: "Start with ActionBridge", href: "/actionbridge" }}
        />
      )}
    </div>
  );
}
