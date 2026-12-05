"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FolderLock } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { SignInPrompt } from "@/components/auth/sign-in-prompt";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  ApiError,
  CATEGORY_TO_API,
  categoryFromApi,
  incidentsApi,
  statusFromApi,
} from "@/lib/api";
import type {
  ApiIncident,
  ApiIncidentCategory,
  ApiIncidentStatus,
} from "@/lib/api";
import {
  INCIDENT_CATEGORY_LABELS,
  INCIDENT_STATUS_LABELS,
} from "@/lib/constants";
import { caseReference, fromDateInputValue } from "@/lib/case";
import { formatRelative, pluralise } from "@/lib/format";
import type { IncidentCategory, IncidentStatus } from "@/types";

type StatusFilter = IncidentStatus | "all";
type CategoryFilter = IncidentCategory | "all";

const CATEGORY_ORDER = Object.keys(INCIDENT_CATEGORY_LABELS) as IncidentCategory[];
const STATUS_ORDER = Object.keys(INCIDENT_STATUS_LABELS) as IncidentStatus[];

function describeLoadError(cause: unknown): string {
  if (cause instanceof ApiError && cause.status === 429) {
    return "Kelela is handling a lot of requests right now. Please wait a moment and try again.";
  }
  return "Kelela could not load your cases. Check your connection and try again.";
}

export function CaseDashboard() {
  const { status: authStatus } = useAuth();
  const router = useRouter();

  const [incidents, setIncidents] = React.useState<ApiIncident[] | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [reloadKey, setReloadKey] = React.useState(0);

  const [query, setQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>("all");
  const [categoryFilter, setCategoryFilter] =
    React.useState<CategoryFilter>("all");

  React.useEffect(() => {
    if (authStatus !== "authenticated") return;
    let active = true;
    setLoading(true);
    setError(null);

    incidentsApi
      .list({ limit: 100 })
      .then((result) => {
        if (active) setIncidents(result.items);
      })
      .catch((cause: unknown) => {
        if (active) setError(describeLoadError(cause));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [authStatus, reloadKey]);

  const filtered = React.useMemo(() => {
    const needle = query.trim().toLowerCase();
    return (incidents ?? []).filter((incident) => {
      const matchesQuery =
        needle.length === 0 ||
        incident.title.toLowerCase().includes(needle) ||
        incident.description.toLowerCase().includes(needle) ||
        caseReference(incident.id).toLowerCase().includes(needle);

      const matchesStatus =
        statusFilter === "all" ||
        statusFromApi(incident.status) === statusFilter;
      const matchesCategory =
        categoryFilter === "all" ||
        categoryFromApi(incident.category) === categoryFilter;

      return matchesQuery && matchesStatus && matchesCategory;
    });
  }, [incidents, query, statusFilter, categoryFilter]);

  const hasFilters =
    query.trim().length > 0 || statusFilter !== "all" || categoryFilter !== "all";

  const clearFilters = () => {
    setQuery("");
    setStatusFilter("all");
    setCategoryFilter("all");
  };

  const [dialogOpen, setDialogOpen] = React.useState(false);

  if (authStatus === "loading") {
    return <DashboardLoading />;
  }

  if (authStatus === "anonymous") {
    return (
      <SignInPrompt
        title="Sign in to see your cases"
        description="A case belongs to your account and is only visible to you. Sign in to view, create, or export your incident records. Kelela never creates a case on its own."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-body" aria-live="polite">
          {incidents === null
            ? "Loading your cases…"
            : `${pluralise(incidents.length, "case")} in your workspace`}
        </p>
        <Button onClick={() => setDialogOpen(true)}>
          <Icon name="Plus" size={16} className="h-4 w-4" />
          New case
        </Button>
      </div>

      <Card>
        <CardContent className="grid gap-4 p-5 pt-5 lg:grid-cols-[1.6fr_1fr_1fr]">
          <div className="space-y-2">
            <label
              htmlFor="case-search"
              className="block text-sm font-medium text-ink"
            >
              Search cases
            </label>
            <div className="relative">
              <Icon
                name="Search"
                size={16}
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-subtle"
              />
              <Input
                id="case-search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by title, notes or reference"
                className="pl-10"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="case-status"
              className="block text-sm font-medium text-ink"
            >
              Status
            </label>
            <Select
              id="case-status"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as StatusFilter)
              }
            >
              <option value="all">All statuses</option>
              {STATUS_ORDER.map((status) => (
                <option key={status} value={status}>
                  {INCIDENT_STATUS_LABELS[status]}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="case-category"
              className="block text-sm font-medium text-ink"
            >
              Category
            </label>
            <Select
              id="case-category"
              value={categoryFilter}
              onChange={(event) =>
                setCategoryFilter(event.target.value as CategoryFilter)
              }
            >
              <option value="all">All categories</option>
              {CATEGORY_ORDER.map((category) => (
                <option key={category} value={category}>
                  {INCIDENT_CATEGORY_LABELS[category]}
                </option>
              ))}
            </Select>
          </div>

          {hasFilters ? (
            <div className="lg:col-span-3">
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                <Icon name="RotateCcw" size={14} className="h-3.5 w-3.5" />
                Clear filters
              </Button>
            </div>
          ) : null}
        </CardContent>
      </Card>

      {loading ? (
        <DashboardLoading />
      ) : error ? (
        <Alert tone="caution" title="Could not load your cases">
          <div className="space-y-3">
            <p>{error}</p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setReloadKey((key) => key + 1)}
            >
              <Icon name="RefreshCw" size={14} className="h-3.5 w-3.5" />
              Try again
            </Button>
          </div>
        </Alert>
      ) : incidents && incidents.length === 0 ? (
        <EmptyState
          icon={FolderLock}
          title="No cases yet"
          description="A case is a private space you create to organise what happened. Kelela never creates one without your decision."
          action={{
            label: "Create your first case",
            onClick: () => setDialogOpen(true),
          }}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={FolderLock}
          title="No cases match those filters"
          description="Try a different search term, or clear the filters to see everything again."
          action={{ label: "Clear filters", onClick: clearFilters, variant: "outline" }}
        />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((incident) => (
            <li key={incident.id}>
              <CaseCard incident={incident} />
            </li>
          ))}
        </ul>
      )}

      <NewCaseDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onCreated={(incident) => {
          setDialogOpen(false);
          router.push(`/incidents/${incident.id}`);
        }}
      />
    </div>
  );
}

function DashboardLoading() {
  return (
    <div
      className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
      aria-hidden="true"
    >
      {[0, 1, 2].map((index) => (
        <div
          key={index}
          className="h-40 animate-pulse rounded-2xl border border-line bg-surface-2/60"
        />
      ))}
      <span className="sr-only" role="status">
        Loading cases
      </span>
    </div>
  );
}

function CaseCard({ incident }: { incident: ApiIncident }) {
  return (
    <Link
      href={`/incidents/${incident.id}`}
      className="group flex h-full flex-col rounded-2xl border border-line bg-surface p-5 shadow-soft transition-colors hover:border-brand-300"
    >
      <div className="flex items-start justify-between gap-3">
        <StatusBadge status={statusFromApi(incident.status)} />
        <span className="shrink-0 text-xs font-medium text-subtle">
          {formatRelative(incident.updated_at)}
        </span>
      </div>

      <h3 className="mt-3.5 text-base font-semibold leading-snug text-ink group-hover:text-brand-800">
        {incident.title}
      </h3>

      {incident.description ? (
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-body">
          {incident.description}
        </p>
      ) : (
        <p className="mt-2 text-sm italic text-subtle">
          No description added yet.
        </p>
      )}

      <dl className="mt-4 space-y-1.5 text-xs text-subtle">
        <div className="flex items-center gap-2">
          <Icon name="Filter" size={13} className="h-3.5 w-3.5" />
          <dt className="sr-only">Category</dt>
          <dd>{INCIDENT_CATEGORY_LABELS[categoryFromApi(incident.category)]}</dd>
        </div>
        <div className="flex items-center gap-2">
          <Icon name="Calendar" size={13} className="h-3.5 w-3.5" />
          <dt className="sr-only">Created</dt>
          <dd>Created {formatRelative(incident.created_at)}</dd>
        </div>
      </dl>

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-4 text-xs">
        <span className="font-mono text-subtle">
          {caseReference(incident.id)}
        </span>
        <span className="inline-flex items-center gap-1.5 font-medium text-brand-700 transition-all group-hover:gap-2.5">
          Open case
          <Icon name="ArrowRight" size={14} className="h-3.5 w-3.5" />
        </span>
      </div>
    </Link>
  );
}

const DESCRIPTION_MAX = 10000;

function NewCaseDialog({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: (incident: ApiIncident) => void;
}) {
  const [title, setTitle] = React.useState("");
  const [category, setCategory] = React.useState<ApiIncidentCategory>("unclear");
  const [description, setDescription] = React.useState("");
  const [incidentDate, setIncidentDate] = React.useState("");
  const [working, setWorking] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const reset = () => {
    setTitle("");
    setCategory("unclear");
    setDescription("");
    setIncidentDate("");
    setError(null);
    setWorking(false);
  };

  const handleClose = () => {
    if (working) return;
    reset();
    onClose();
  };

  const canSubmit = title.trim().length > 0 && !working;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) return;
    setWorking(true);
    setError(null);
    try {
      const created = await incidentsApi.create({
        title: title.trim(),
        description: description.trim(),
        category,
        incident_date: fromDateInputValue(incidentDate),
      });
      reset();
      onCreated(created);
    } catch (cause) {
      setError(
        cause instanceof ApiError && cause.status === 401
          ? "Your session has expired. Please sign in again."
          : "Kelela could not create the case. Please try again.",
      );
      setWorking(false);
    }
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      title="Create a case"
      description="A case is stored in your account and is only visible to you. You can add, edit, or delete any part of it later."
      footer={
        <>
          <Button variant="outline" onClick={handleClose} disabled={working}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="new-case-form"
            disabled={!canSubmit}
            aria-busy={working}
          >
            {working ? (
              <Icon name="RefreshCw" size={16} className="h-4 w-4 animate-spin" />
            ) : null}
            Create case
          </Button>
        </>
      }
    >
      <form id="new-case-form" className="space-y-4" onSubmit={handleSubmit}>
        {error ? (
          <Alert tone="caution" title="Could not create the case">
            {error}
          </Alert>
        ) : null}

        <Field label="Case title" htmlFor="new-case-title">
          <Input
            id="new-case-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="A short name you will recognise"
            maxLength={200}
          />
        </Field>

        <Field label="Situation category" htmlFor="new-case-category">
          <Select
            id="new-case-category"
            value={category}
            onChange={(event) =>
              setCategory(event.target.value as ApiIncidentCategory)
            }
          >
            {CATEGORY_ORDER.map((value) => (
              <option key={value} value={CATEGORY_TO_API[value]}>
                {INCIDENT_CATEGORY_LABELS[value]}
              </option>
            ))}
          </Select>
          <p className="mt-1.5 text-xs text-subtle">
            &ldquo;Not yet categorised&rdquo; is fine. You can change this later.
          </p>
        </Field>

        <Field label="Description (optional)" htmlFor="new-case-description">
          <Textarea
            id="new-case-description"
            value={description}
            onChange={(event) =>
              setDescription(event.target.value.slice(0, DESCRIPTION_MAX))
            }
            placeholder="Describe what happened in your own words. Only what you choose to write is saved."
            rows={5}
          />
        </Field>

        <Field
          label="When did this start? (optional)"
          htmlFor="new-case-date"
          helper="Leave blank if you are unsure. Kelela will not invent a date."
        >
          <Input
            id="new-case-date"
            type="date"
            value={incidentDate}
            onChange={(event) => setIncidentDate(event.target.value)}
          />
        </Field>
      </form>
    </Dialog>
  );
}
