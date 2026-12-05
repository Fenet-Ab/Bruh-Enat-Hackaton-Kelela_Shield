"use client";

import * as React from "react";
import { HeartHandshake } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, Label, Select } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { sampleSupportServices } from "@/data/support-services";
import { SUPPORT_CATEGORY_LABELS } from "@/lib/constants";
import { pluralise } from "@/lib/format";
import type { SupportCategory, SupportService } from "@/types";

type CategoryFilter = SupportCategory | "all";

export function SupportDirectory() {
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState<CategoryFilter>("all");
  const [location, setLocation] = React.useState("");

  const filtered = React.useMemo(() => {
    const needle = query.trim().toLowerCase();
    const place = location.trim().toLowerCase();

    return sampleSupportServices.filter((service) => {
      const matchesQuery =
        needle.length === 0 ||
        service.name.toLowerCase().includes(needle) ||
        service.organisation.toLowerCase().includes(needle) ||
        service.description.toLowerCase().includes(needle);

      const matchesCategory =
        category === "all" || service.category === category;

      const matchesLocation =
        place.length === 0 || service.location.toLowerCase().includes(place);

      return matchesQuery && matchesCategory && matchesLocation;
    });
  }, [query, category, location]);

  const hasFilters =
    query.trim().length > 0 || category !== "all" || location.trim().length > 0;

  const clearFilters = () => {
    setQuery("");
    setCategory("all");
    setLocation("");
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4 rounded-2xl border border-line bg-surface p-5 shadow-soft">
        <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr_1fr]">
          <div className="space-y-2">
            <Label htmlFor="support-search">Search services</Label>
            <div className="relative">
              <Icon
                name="Search"
                size={16}
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-subtle"
              />
              <Input
                id="support-search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by name, organisation or description"
                className="pl-10"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="support-category">Category</Label>
            <Select
              id="support-category"
              value={category}
              onChange={(event) =>
                setCategory(event.target.value as CategoryFilter)
              }
            >
              <option value="all">All categories</option>
              {(Object.keys(SUPPORT_CATEGORY_LABELS) as SupportCategory[]).map(
                (value) => (
                  <option key={value} value={value}>
                    {SUPPORT_CATEGORY_LABELS[value]}
                  </option>
                ),
              )}
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="support-location">Location</Label>
            <Input
              id="support-location"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              placeholder="Filter by area"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
          <p className="text-sm text-subtle" role="status" aria-live="polite">
            {pluralise(filtered.length, "service")} shown
          </p>
          <button
            type="button"
            onClick={clearFilters}
            disabled={!hasFilters}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium text-brand-700 transition-colors hover:bg-brand-50 disabled:opacity-50"
          >
            <Icon name="RotateCcw" size={14} className="h-3.5 w-3.5" />
            Clear filters
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={HeartHandshake}
          title="No services match your filters"
          description="This directory only contains clearly labelled sample entries, so a specific search may return nothing. Try clearing the filters to see the full demonstration list."
          action={{ label: "Clear filters", onClick: clearFilters, variant: "outline" }}
        />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {filtered.map((service) => (
            <li key={service.id}>
              <ServiceCard service={service} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ServiceCard({ service }: { service: SupportService }) {
  return (
    <article className="flex h-full flex-col rounded-2xl border border-line bg-surface p-5 shadow-soft">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="lavender">
          {SUPPORT_CATEGORY_LABELS[service.category]}
        </Badge>
        <Badge tone="neutral">Sample entry</Badge>
      </div>

      <h3 className="mt-3.5 text-base font-semibold leading-snug text-ink">
        {service.name}
      </h3>
      <p className="mt-1 text-xs text-subtle">{service.organisation}</p>

      <p className="mt-3 text-sm leading-relaxed text-body">
        {service.description}
      </p>

      <dl className="mt-4 space-y-2 text-xs">
        <DetailRow icon="MapPin" label="Location" value={service.location} />
        <DetailRow
          icon="Phone"
          label="Contact"
          value={service.contactLabel}
        />
        <DetailRow
          icon="BadgeCheck"
          label="Eligibility"
          value={service.eligibility}
        />
        <DetailRow
          icon="Clock"
          label="Availability"
          value={service.availability}
        />
        <DetailRow
          icon="Languages"
          label="Languages"
          value={service.languages.join(", ")}
        />
      </dl>
    </article>
  );
}

function DetailRow({
  icon,
  label,
  value,
}: {
  icon: string;
  label: string;
  value: string;
}) {
  return (
    <div className="flex gap-2.5">
      <Icon
        name={icon}
        size={14}
        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-500"
      />
      <dt className="sr-only">{label}</dt>
      <dd className="text-body">
        <span className="font-medium text-ink">{label}: </span>
        {value}
      </dd>
    </div>
  );
}
