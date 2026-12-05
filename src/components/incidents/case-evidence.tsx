"use client";

import * as React from "react";
import { FolderArchive } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ConfirmDialog, Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import {
  ApiError,
  EVIDENCE_TYPE_TO_API,
  evidenceApi,
  evidenceTypeFromApi,
  timelineApi,
} from "@/lib/api";
import type {
  ApiEvidence,
  ApiEvidenceType,
  ApiTimelineEvent,
} from "@/lib/api";
import { EVIDENCE_TYPE_LABELS } from "@/lib/constants";
import {
  firstValidationMessage,
  fromDateInputValue,
  isNotFound,
  isSessionExpired,
  isSha256,
  toDateInputValue,
} from "@/lib/case";
import { formatDate, pluralise } from "@/lib/format";
import type { EvidenceType } from "@/types";

const EVIDENCE_NOTICE =
  "Your original files are not uploaded or stored by Kelela in this version. This register only organizes information about evidence you keep separately.";

const TYPE_ORDER = Object.keys(EVIDENCE_TYPE_LABELS) as EvidenceType[];

export function CaseEvidence({ incidentId }: { incidentId: string }) {
  const [items, setItems] = React.useState<ApiEvidence[] | null>(null);
  const [events, setEvents] = React.useState<ApiTimelineEvent[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [reloadKey, setReloadKey] = React.useState(0);

  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<ApiEvidence | null>(null);
  const [deleting, setDeleting] = React.useState<ApiEvidence | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [actionError, setActionError] = React.useState<string | null>(null);

  React.useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    Promise.all([
      evidenceApi.list(incidentId),
      timelineApi.list(incidentId).catch(() => null),
    ])
      .then(([evidence, timeline]) => {
        if (!active) return;
        setItems(evidence.items);
        setEvents(timeline?.items ?? []);
      })
      .catch((cause: unknown) => {
        if (active) setError(loadMessage(cause));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [incidentId, reloadKey]);

  const eventTitle = (id: string | null): string | null => {
    if (!id) return null;
    return events.find((event) => event.id === id)?.title ?? null;
  };

  const openAdd = () => {
    setEditing(null);
    setActionError(null);
    setDialogOpen(true);
  };

  const openEdit = (item: ApiEvidence) => {
    setEditing(item);
    setActionError(null);
    setDialogOpen(true);
  };

  async function handleDelete() {
    if (!deleting) return;
    setBusy(true);
    setActionError(null);
    try {
      await evidenceApi.remove(incidentId, deleting.id);
      setDeleting(null);
      setReloadKey((key) => key + 1);
    } catch (cause) {
      setActionError(describeActionError(cause));
      setDeleting(null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-ink">
            Evidence register
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-body">
            Keep track of evidence you already have, and where it is. Nothing is
            uploaded.
          </p>
        </div>
        <Button onClick={openAdd}>
          <Icon name="Plus" size={16} className="h-4 w-4" />
          Add entry
        </Button>
      </div>

      <Alert tone="info" title="You keep your original files">
        {EVIDENCE_NOTICE}
      </Alert>

      {actionError ? (
        <Alert tone="caution" title="That did not work">
          {actionError}
        </Alert>
      ) : null}

      {loading ? (
        <div
          className="h-24 animate-pulse rounded-2xl border border-line bg-surface-2/60"
          role="status"
        >
          <span className="sr-only">Loading the evidence register</span>
        </div>
      ) : error ? (
        <Alert tone="caution" title="Could not load the evidence register">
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
      ) : items && items.length === 0 ? (
        <EmptyState
          icon={FolderArchive}
          title="Nothing registered yet"
          description="Add an entry to describe a screenshot, message export, or other record you are keeping. You do not need to add everything."
          action={{ label: "Add an entry", onClick: openAdd }}
        />
      ) : (
        <ul className="space-y-3">
          {(items ?? []).map((item) => {
            const linked = eventTitle(item.timeline_event_id);
            return (
              <li key={item.id}>
                <Card>
                  <CardContent className="space-y-3 p-5 pt-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-semibold text-ink">
                            {item.title}
                          </h3>
                          <Badge tone="neutral">
                            {EVIDENCE_TYPE_LABELS[
                              evidenceTypeFromApi(item.evidence_type)
                            ]}
                          </Badge>
                        </div>
                        <p className="text-xs text-subtle">
                          {item.occurred_at
                            ? `Dated ${formatDate(item.occurred_at)}`
                            : "No date recorded"}
                          {linked ? ` · Linked to “${linked}”` : ""}
                        </p>
                      </div>
                      <div className="flex shrink-0 gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openEdit(item)}
                        >
                          <Icon name="Pencil" size={14} className="h-3.5 w-3.5" />
                          Edit
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => {
                            setActionError(null);
                            setDeleting(item);
                          }}
                        >
                          <Icon
                            name="Trash2"
                            size={14}
                            className="h-3.5 w-3.5"
                          />
                          Delete
                        </Button>
                      </div>
                    </div>

                    {item.description ? (
                      <p className="text-sm leading-relaxed text-body">
                        {item.description}
                      </p>
                    ) : null}

                    <dl className="grid gap-2 text-xs text-subtle sm:grid-cols-2">
                      {item.original_location ? (
                        <div className="flex items-start gap-2">
                          <Icon
                            name="MapPin"
                            size={13}
                            className="mt-0.5 h-3.5 w-3.5 shrink-0"
                          />
                          <div>
                            <dt className="sr-only">Where the original is kept</dt>
                            <dd className="break-words">
                              {item.original_location}
                            </dd>
                          </div>
                        </div>
                      ) : null}
                      {item.sha256_hash ? (
                        <div className="flex items-start gap-2">
                          <Icon
                            name="KeyRound"
                            size={13}
                            className="mt-0.5 h-3.5 w-3.5 shrink-0"
                          />
                          <div className="min-w-0">
                            <dt className="sr-only">SHA-256 hash</dt>
                            <dd className="font-mono break-all">
                              {item.sha256_hash}
                            </dd>
                          </div>
                        </div>
                      ) : null}
                    </dl>
                  </CardContent>
                </Card>
              </li>
            );
          })}
        </ul>
      )}

      {items ? (
        <p className="text-xs text-subtle">
          {pluralise(items.length, "entry", "entries")}
        </p>
      ) : null}

      <EvidenceDialog
        open={dialogOpen}
        initial={editing}
        events={events}
        busy={busy}
        error={actionError}
        onClose={() => {
          if (busy) return;
          setDialogOpen(false);
          setEditing(null);
        }}
        onSubmit={async (input) => {
          setBusy(true);
          setActionError(null);
          try {
            if (editing) {
              await evidenceApi.update(incidentId, editing.id, input);
            } else {
              await evidenceApi.create(incidentId, input);
            }
            setDialogOpen(false);
            setEditing(null);
            setReloadKey((key) => key + 1);
          } catch (cause) {
            setActionError(describeActionError(cause));
          } finally {
            setBusy(false);
          }
        }}
      />

      <ConfirmDialog
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        title="Delete this entry?"
        description="This removes the entry from your register. It does not affect any file you keep elsewhere."
        confirmLabel="Delete entry"
        cancelLabel="Keep it"
        tone="danger"
      />
    </div>
  );
}

function EvidenceDialog({
  open,
  initial,
  events,
  busy,
  error,
  onClose,
  onSubmit,
}: {
  open: boolean;
  initial: ApiEvidence | null;
  events: ApiTimelineEvent[];
  busy: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (input: {
    title: string;
    evidence_type: ApiEvidenceType;
    description: string;
    occurred_at: string | null;
    timeline_event_id: string | null;
    original_location: string | null;
    sha256_hash: string | null;
  }) => void;
}) {
  const [title, setTitle] = React.useState("");
  const [type, setType] = React.useState<EvidenceType>("screenshot");
  const [description, setDescription] = React.useState("");
  const [occurred, setOccurred] = React.useState("");
  const [linkedEvent, setLinkedEvent] = React.useState("");
  const [location, setLocation] = React.useState("");
  const [hash, setHash] = React.useState("");
  const [hashTouched, setHashTouched] = React.useState(false);

  React.useEffect(() => {
    if (!open) return;
    setTitle(initial?.title ?? "");
    setType(
      initial ? evidenceTypeFromApi(initial.evidence_type) : ("screenshot" as EvidenceType),
    );
    setDescription(initial?.description ?? "");
    setOccurred(toDateInputValue(initial?.occurred_at ?? null));
    setLinkedEvent(initial?.timeline_event_id ?? "");
    setLocation(initial?.original_location ?? "");
    setHash(initial?.sha256_hash ?? "");
    setHashTouched(false);
  }, [open, initial]);

  const hashInvalid = hash.trim().length > 0 && !isSha256(hash);
  const canSubmit = title.trim().length > 0 && !busy && !hashInvalid;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit) return;
    onSubmit({
      title: title.trim(),
      evidence_type: EVIDENCE_TYPE_TO_API[type],
      description: description.trim(),
      occurred_at: fromDateInputValue(occurred),
      timeline_event_id: linkedEvent || null,
      original_location: location.trim() || null,
      sha256_hash: hash.trim() ? hash.trim().toLowerCase() : null,
    });
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={initial ? "Edit evidence entry" : "Add evidence entry"}
      description="This records information about evidence only. No file is uploaded."
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="evidence-form"
            disabled={!canSubmit}
            aria-busy={busy}
          >
            {busy ? (
              <Icon name="RefreshCw" size={16} className="h-4 w-4 animate-spin" />
            ) : null}
            {initial ? "Save changes" : "Add entry"}
          </Button>
        </>
      }
    >
      <form id="evidence-form" className="space-y-4" onSubmit={handleSubmit}>
        {error ? (
          <Alert tone="caution" title="That did not work">
            {error}
          </Alert>
        ) : null}

        <Field label="What is it" htmlFor="evidence-title">
          <Input
            id="evidence-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="For example: Screenshot of messages, 3 Nov"
            maxLength={200}
          />
        </Field>

        <Field label="Type" htmlFor="evidence-type">
          <Select
            id="evidence-type"
            value={type}
            onChange={(event) => setType(event.target.value as EvidenceType)}
          >
            {TYPE_ORDER.map((value) => (
              <option key={value} value={value}>
                {EVIDENCE_TYPE_LABELS[value]}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Short description (optional)" htmlFor="evidence-description">
          <Textarea
            id="evidence-description"
            value={description}
            onChange={(event) =>
              setDescription(event.target.value.slice(0, 5000))
            }
            rows={3}
            placeholder="A brief note about what this shows."
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Date on the file (optional)"
            htmlFor="evidence-date"
            helper="Leave blank if unsure."
          >
            <Input
              id="evidence-date"
              type="date"
              value={occurred}
              onChange={(event) => setOccurred(event.target.value)}
            />
          </Field>

          <Field
            label="Related timeline event (optional)"
            htmlFor="evidence-event"
          >
            <Select
              id="evidence-event"
              value={linkedEvent}
              onChange={(event) => setLinkedEvent(event.target.value)}
            >
              <option value="">Not linked</option>
              {events.map((event) => (
                <option key={event.id} value={event.id}>
                  {event.title}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <Field
          label="Where the original is kept (optional)"
          htmlFor="evidence-location"
          helper="For example: “Phone camera roll”, “Email folder”, “Printed copy at home”. Do not add passwords."
        >
          <Input
            id="evidence-location"
            value={location}
            onChange={(event) => setLocation(event.target.value.slice(0, 255))}
            placeholder="Where you keep the original"
          />
        </Field>

        <Field
          label="SHA-256 hash (optional)"
          htmlFor="evidence-hash"
          helper="If you already have a SHA-256 hash of the file, you can record it here. A hash does not prove who created a file, that it has not changed since, or that it can be used in court."
        >
          <Input
            id="evidence-hash"
            value={hash}
            onChange={(event) => {
              setHash(event.target.value.slice(0, 64));
              setHashTouched(true);
            }}
            onBlur={() => setHashTouched(true)}
            placeholder="64 hexadecimal characters"
            aria-invalid={hashTouched && hashInvalid}
            aria-describedby={
              hashTouched && hashInvalid ? "evidence-hash-error" : undefined
            }
            className="font-mono"
          />
          {hashTouched && hashInvalid ? (
            <p
              id="evidence-hash-error"
              className="mt-1.5 text-xs text-critical-600"
            >
              A SHA-256 hash is 64 characters long and uses only the numbers 0–9
              and the letters a–f.
            </p>
          ) : null}
        </Field>
      </form>
    </Dialog>
  );
}

function loadMessage(cause: unknown): string {
  if (isSessionExpired(cause)) {
    return "Your session has expired. Please sign in again.";
  }
  if (isNotFound(cause)) {
    return "This case could not be found.";
  }
  return "Kelela could not load the evidence register. Please try again.";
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
