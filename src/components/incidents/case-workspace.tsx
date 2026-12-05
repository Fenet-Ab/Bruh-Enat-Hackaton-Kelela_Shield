"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FolderLock } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { SignInPrompt } from "@/components/auth/sign-in-prompt";
import { CaseEvidence } from "@/components/incidents/case-evidence";
import { CaseNotes } from "@/components/incidents/case-notes";
import { CaseReport } from "@/components/incidents/case-report";
import { CaseTimeline } from "@/components/incidents/case-timeline";
import { Alert } from "@/components/ui/alert";
import { Button, buttonClasses } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ConfirmDialog, Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { PriorityBadge, StatusBadge } from "@/components/ui/status-badge";
import {
  ApiError,
  CATEGORY_TO_API,
  PRIORITY_TO_API,
  STATUS_TO_API,
  categoryFromApi,
  incidentsApi,
  priorityFromApi,
  statusFromApi,
} from "@/lib/api";
import type {
  ApiIncident,
  ApiIncidentCategory,
  ApiIncidentStatus,
  ApiPriority,
} from "@/lib/api";
import {
  COERCION_LABELS,
  DIGITAL_ABUSE_LABELS,
  INCIDENT_CATEGORY_LABELS,
  INCIDENT_STATUS_LABELS,
  PHYSICAL_SAFETY_LABELS,
  PRIORITY_LABELS,
  RESPONSE_URGENCY_LABELS,
  THREAT_CATEGORY_LABELS,
} from "@/lib/constants";
import {
  caseReference,
  firstValidationMessage,
  fromDateInputValue,
  isNotFound,
  isSessionExpired,
  toDateInputValue,
} from "@/lib/case";
import { formatDate, formatDateTime } from "@/lib/format";
import type { IncidentCategory, IncidentStatus, PriorityLevel } from "@/types";

type TabId = "overview" | "timeline" | "notes" | "evidence" | "report";

const TABS: { id: TabId; label: string; icon: string }[] = [
  { id: "overview", label: "Overview", icon: "Info" },
  { id: "timeline", label: "Timeline", icon: "Clock" },
  { id: "notes", label: "Private notes", icon: "StickyNote" },
  { id: "evidence", label: "Evidence register", icon: "Archive" },
  { id: "report", label: "Case report", icon: "FileText" },
];

const CATEGORY_ORDER = Object.keys(INCIDENT_CATEGORY_LABELS) as IncidentCategory[];
const STATUS_ORDER = Object.keys(INCIDENT_STATUS_LABELS) as IncidentStatus[];
const PRIORITY_ORDER = Object.keys(PRIORITY_LABELS) as PriorityLevel[];

const DESCRIPTION_MAX = 10000;

export function CaseWorkspace({ incidentId }: { incidentId: string }) {
  const { status: authStatus } = useAuth();
  const router = useRouter();

  const [incident, setIncident] = React.useState<ApiIncident | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [missing, setMissing] = React.useState(false);
  const [reloadKey, setReloadKey] = React.useState(0);

  const [tab, setTab] = React.useState<TabId>("overview");
  const [editOpen, setEditOpen] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [actionError, setActionError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (authStatus !== "authenticated") return;
    let active = true;
    setLoading(true);
    setError(null);
    setMissing(false);

    incidentsApi
      .get(incidentId)
      .then((result) => {
        if (active) setIncident(result);
      })
      .catch((cause: unknown) => {
        if (!active) return;
        if (isNotFound(cause)) {
          setMissing(true);
        } else {
          setError(loadMessage(cause));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [incidentId, authStatus, reloadKey]);

  async function handleDelete() {
    setBusy(true);
    setActionError(null);
    try {
      await incidentsApi.remove(incidentId);
      router.push("/incidents");
      router.refresh();
    } catch (cause) {
      setActionError(describeActionError(cause));
      setDeleteOpen(false);
      setBusy(false);
    }
  }

  if (authStatus === "loading") {
    return <WorkspaceLoading />;
  }

  if (authStatus === "anonymous") {
    return (
      <SignInPrompt
        title="Sign in to open this case"
        description="A case belongs to your account and is only visible to you. Sign in to view and work on your record."
      />
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/incidents"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 transition-colors hover:text-brand-800"
        >
          <Icon name="ArrowLeft" size={14} className="h-3.5 w-3.5" />
          All cases
        </Link>
      </div>

      {missing ? (
        <EmptyState
          icon={FolderLock}
          title="This case could not be found"
          description="It may have been deleted, or it may belong to a different account. Kelela shows the same message either way so it never reveals that a case exists."
          action={{ label: "Back to your cases", href: "/incidents" }}
        />
      ) : error ? (
        <Alert tone="caution" title="Could not load this case">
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
      ) : loading || !incident ? (
        <WorkspaceLoading />
      ) : (
        <>
          {actionError ? (
            <Alert tone="caution" title="That did not work">
              {actionError}
            </Alert>
          ) : null}

          <CaseHeader
            incident={incident}
            onEdit={() => {
              setActionError(null);
              setEditOpen(true);
            }}
            onDelete={() => {
              setActionError(null);
              setDeleteOpen(true);
            }}
          />

          <CaseTabs current={tab} onChange={setTab} />

          <div
            role="tabpanel"
            id={`case-panel-${tab}`}
            aria-labelledby={`case-tab-${tab}`}
          >
            {tab === "overview" ? <CaseOverview incident={incident} /> : null}
            {tab === "timeline" ? <CaseTimeline incidentId={incident.id} /> : null}
            {tab === "notes" ? <CaseNotes incidentId={incident.id} /> : null}
            {tab === "evidence" ? <CaseEvidence incidentId={incident.id} /> : null}
            {tab === "report" ? <CaseReport incidentId={incident.id} /> : null}
          </div>

          <EditCaseDialog
            open={editOpen}
            incident={incident}
            busy={busy}
            error={actionError}
            onClose={() => {
              if (busy) return;
              setEditOpen(false);
            }}
            onSubmit={async (input) => {
              setBusy(true);
              setActionError(null);
              try {
                const updated = await incidentsApi.update(incident.id, input);
                setIncident(updated);
                setEditOpen(false);
              } catch (cause) {
                setActionError(describeActionError(cause));
              } finally {
                setBusy(false);
              }
            }}
          />

          <ConfirmDialog
            open={deleteOpen}
            onClose={() => {
              if (busy) return;
              setDeleteOpen(false);
            }}
            onConfirm={handleDelete}
            title="Delete this case?"
            description="This removes the case and everything in it — its timeline, private notes, and evidence register. It cannot be undone."
            confirmLabel="Delete case"
            cancelLabel="Keep it"
            tone="danger"
          >
            <p className="text-sm leading-relaxed text-body">
              Any files you keep elsewhere are not affected. Only the record
              inside Kelela is deleted.
            </p>
          </ConfirmDialog>
        </>
      )}
    </div>
  );
}

function WorkspaceLoading() {
  return (
    <div className="space-y-6" role="status">
      <div className="h-28 animate-pulse rounded-2xl border border-line bg-surface-2/60" />
      <div className="h-10 w-full max-w-xl animate-pulse rounded-full border border-line bg-surface-2/60" />
      <span className="sr-only">Loading the case</span>
    </div>
  );
}

function CaseHeader({
  incident,
  onEdit,
  onDelete,
}: {
  incident: ApiIncident;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <header className="space-y-4 border-b border-line pb-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={statusFromApi(incident.status)} />
            <PriorityBadge priority={priorityFromApi(incident.priority)} />
            <span className="font-mono text-xs text-subtle">
              {caseReference(incident.id)}
            </span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            {incident.title}
          </h1>
          <p className="text-sm leading-relaxed text-body">
            {INCIDENT_CATEGORY_LABELS[categoryFromApi(incident.category)]}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={onEdit}>
            <Icon name="Pencil" size={14} className="h-3.5 w-3.5" />
            Edit case
          </Button>
          <Button variant="danger" size="sm" onClick={onDelete}>
            <Icon name="Trash2" size={14} className="h-3.5 w-3.5" />
            Delete case
          </Button>
        </div>
      </div>

      <dl className="grid gap-4 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-subtle">
            When it started
          </dt>
          <dd className="mt-1 text-ink">
            {incident.incident_date
              ? formatDate(incident.incident_date)
              : "Not recorded"}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-subtle">
            Created
          </dt>
          <dd className="mt-1 text-ink">{formatDate(incident.created_at)}</dd>
        </div>
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-subtle">
            Last updated
          </dt>
          <dd className="mt-1 text-ink">{formatDateTime(incident.updated_at)}</dd>
        </div>
      </dl>
    </header>
  );
}

function CaseTabs({
  current,
  onChange,
}: {
  current: TabId;
  onChange: (tab: TabId) => void;
}) {
  return (
    <div
      role="tablist"
      aria-label="Case sections"
      className="flex flex-wrap gap-2 border-b border-line pb-px"
    >
      {TABS.map((item) => {
        const active = item.id === current;
        return (
          <button
            key={item.id}
            id={`case-tab-${item.id}`}
            type="button"
            role="tab"
            aria-selected={active}
            aria-controls={`case-panel-${item.id}`}
            onClick={() => onChange(item.id)}
            className={
              "inline-flex items-center gap-2 rounded-t-lg border-b-2 px-3.5 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-200 " +
              (active
                ? "border-brand-700 text-brand-800"
                : "border-transparent text-subtle hover:border-line-strong hover:text-ink")
            }
          >
            <Icon name={item.icon} size={16} className="h-4 w-4" />
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

function CaseOverview({ incident }: { incident: ApiIncident }) {
  const assessmentRows = assessmentSummary(incident);

  return (
    <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
      <div className="space-y-6">
        <Card>
          <CardContent className="space-y-4 p-6 pt-6">
            <h2 className="text-base font-semibold text-ink">
              Description in your words
            </h2>
            {incident.description ? (
              <p className="text-sm leading-relaxed whitespace-pre-wrap text-body">
                {incident.description}
              </p>
            ) : (
              <p className="text-sm leading-relaxed text-subtle">
                No description added yet. You can describe what happened in your
                own words whenever you want — it is always optional.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <aside className="space-y-6">
        {assessmentRows.length > 0 ? (
          <Card>
            <CardContent className="space-y-3 p-6 pt-6">
              <div className="flex items-center gap-2">
                <Icon
                  name="Sparkles"
                  size={16}
                  className="h-4 w-4 text-brand-700"
                />
                <h2 className="text-base font-semibold text-ink">
                  Assessment snapshot
                </h2>
              </div>
              <p className="text-xs leading-relaxed text-subtle">
                Saved from an ActionBridge assessment you chose to keep. It is
                decision support, not a final judgement.
              </p>
              <dl className="space-y-2.5 text-sm">
                {assessmentRows.map((row) => (
                  <div key={row.label}>
                    <dt className="text-xs font-medium uppercase tracking-wide text-subtle">
                      {row.label}
                    </dt>
                    <dd className="mt-0.5 text-ink">{row.value}</dd>
                  </div>
                ))}
              </dl>
            </CardContent>
          </Card>
        ) : null}

        <Card>
          <CardContent className="space-y-4 p-6 pt-6">
            <h2 className="text-base font-semibold text-ink">Next steps</h2>
            <p className="text-sm leading-relaxed text-body">
              Use the sections above to record what happened over time, keep
              private notes, register evidence you keep yourself, and prepare a
              report when you are ready.
            </p>
            <Link
              href="/support"
              className={buttonClasses("outline", "sm")}
            >
              <Icon name="HeartHandshake" size={14} className="h-3.5 w-3.5" />
              Browse support options
            </Link>
          </CardContent>
        </Card>
      </aside>
    </div>
  );
}

function assessmentSummary(
  incident: ApiIncident,
): { label: string; value: string }[] {
  const rows: { label: string; value: string }[] = [];
  if (incident.assessment_category) {
    rows.push({
      label: "Assessment category",
      value: THREAT_CATEGORY_LABELS[incident.assessment_category],
    });
  }
  if (incident.digital_abuse_severity) {
    rows.push({
      label: "Digital abuse severity",
      value: DIGITAL_ABUSE_LABELS[incident.digital_abuse_severity],
    });
  }
  if (incident.physical_safety_status) {
    rows.push({
      label: "Physical safety",
      value: PHYSICAL_SAFETY_LABELS[incident.physical_safety_status],
    });
  }
  if (incident.coercion_status) {
    rows.push({
      label: "Coercion",
      value: COERCION_LABELS[incident.coercion_status],
    });
  }
  if (incident.response_urgency) {
    rows.push({
      label: "Response urgency",
      value: RESPONSE_URGENCY_LABELS[incident.response_urgency],
    });
  }
  if (incident.assessment_mode) {
    rows.push({
      label: "How it was assessed",
      value:
        incident.assessment_mode === "full"
          ? "Safety rules plus AI assistance"
          : "Safety rules only",
    });
  }
  return rows;
}

function EditCaseDialog({
  open,
  incident,
  busy,
  error,
  onClose,
  onSubmit,
}: {
  open: boolean;
  incident: ApiIncident;
  busy: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (input: {
    title: string;
    description: string;
    category: ApiIncidentCategory;
    status: ApiIncidentStatus;
    priority: ApiPriority;
    incident_date: string | null;
  }) => void;
}) {
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [category, setCategory] = React.useState<ApiIncidentCategory>("unclear");
  const [status, setStatus] = React.useState<ApiIncidentStatus>("new");
  const [priority, setPriority] = React.useState<ApiPriority>("moderate");
  const [incidentDate, setIncidentDate] = React.useState("");

  React.useEffect(() => {
    if (!open) return;
    setTitle(incident.title);
    setDescription(incident.description);
    setCategory(incident.category);
    setStatus(incident.status);
    setPriority(incident.priority);
    setIncidentDate(toDateInputValue(incident.incident_date));
  }, [open, incident]);

  const canSubmit = title.trim().length > 0 && !busy;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit) return;
    onSubmit({
      title: title.trim(),
      description: description.trim().slice(0, DESCRIPTION_MAX),
      category,
      status,
      priority,
      incident_date: fromDateInputValue(incidentDate),
    });
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Edit case"
      description="Change any part of this case. Nothing is shared when you save."
      className="max-w-xl"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="edit-case-form"
            disabled={!canSubmit}
            aria-busy={busy}
          >
            {busy ? (
              <Icon name="RefreshCw" size={16} className="h-4 w-4 animate-spin" />
            ) : null}
            Save changes
          </Button>
        </>
      }
    >
      <form id="edit-case-form" className="space-y-4" onSubmit={handleSubmit}>
        {error ? (
          <Alert tone="caution" title="Could not save the case">
            {error}
          </Alert>
        ) : null}

        <Field label="Case title" htmlFor="edit-case-title">
          <Input
            id="edit-case-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={200}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Category" htmlFor="edit-case-category">
            <Select
              id="edit-case-category"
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
          </Field>

          <Field label="Status" htmlFor="edit-case-status">
            <Select
              id="edit-case-status"
              value={status}
              onChange={(event) =>
                setStatus(event.target.value as ApiIncidentStatus)
              }
            >
              {STATUS_ORDER.map((value) => (
                <option key={value} value={STATUS_TO_API[value]}>
                  {INCIDENT_STATUS_LABELS[value]}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Priority" htmlFor="edit-case-priority">
            <Select
              id="edit-case-priority"
              value={priority}
              onChange={(event) =>
                setPriority(event.target.value as ApiPriority)
              }
            >
              {PRIORITY_ORDER.map((value) => (
                <option key={value} value={PRIORITY_TO_API[value]}>
                  {PRIORITY_LABELS[value]}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="When it started (optional)" htmlFor="edit-case-date">
            <Input
              id="edit-case-date"
              type="date"
              value={incidentDate}
              onChange={(event) => setIncidentDate(event.target.value)}
            />
          </Field>
        </div>

        <Field label="Description (optional)" htmlFor="edit-case-description">
          <Textarea
            id="edit-case-description"
            value={description}
            onChange={(event) =>
              setDescription(event.target.value.slice(0, DESCRIPTION_MAX))
            }
            rows={5}
          />
        </Field>
      </form>
    </Dialog>
  );
}

function loadMessage(cause: unknown): string {
  if (isSessionExpired(cause)) {
    return "Your session has expired. Please sign in again.";
  }
  return "Kelela could not load this case. Check your connection and try again.";
}

function describeActionError(cause: unknown): string {
  if (isSessionExpired(cause)) {
    return "Your session has expired. Please sign in again.";
  }
  if (cause instanceof ApiError && cause.status === 429) {
    return "Too many requests just now. Please wait a moment and try again.";
  }
  const validation = firstValidationMessage(cause);
  if (validation) return validation;
  return "Kelela could not save that. Please try again.";
}
