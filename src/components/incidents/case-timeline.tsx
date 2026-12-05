"use client";

import * as React from "react";
import { CalendarDays } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ConfirmDialog, Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Field, Input, Textarea } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { ApiError, timelineApi } from "@/lib/api";
import type { ApiTimelineEvent, TimelineEventInput } from "@/lib/api";
import {
  firstValidationMessage,
  fromDateInputValue,
  isSessionExpired,
  toDateInputValue,
} from "@/lib/case";
import { formatDate, pluralise } from "@/lib/format";

export function CaseTimeline({ incidentId }: { incidentId: string }) {
  const [events, setEvents] = React.useState<ApiTimelineEvent[] | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [reloadKey, setReloadKey] = React.useState(0);

  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<ApiTimelineEvent | null>(null);
  const [deleting, setDeleting] = React.useState<ApiTimelineEvent | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [actionError, setActionError] = React.useState<string | null>(null);

  React.useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    timelineApi
      .list(incidentId)
      .then((result) => {
        if (active) setEvents(result.items);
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

  const openAdd = () => {
    setEditing(null);
    setActionError(null);
    setDialogOpen(true);
  };

  const openEdit = (event: ApiTimelineEvent) => {
    setEditing(event);
    setActionError(null);
    setDialogOpen(true);
  };

  async function handleSubmit(input: TimelineEventInput) {
    setBusy(true);
    setActionError(null);
    try {
      if (editing) {
        await timelineApi.update(incidentId, editing.id, input);
      } else {
        await timelineApi.create(incidentId, input);
      }
      setDialogOpen(false);
      setEditing(null);
      setReloadKey((key) => key + 1);
    } catch (cause) {
      setActionError(describeActionError(cause));
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    setBusy(true);
    setActionError(null);
    try {
      await timelineApi.remove(incidentId, deleting.id);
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
            Timeline
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-body">
            Record what happened and when. You can add an event without a date
            if you are not sure — Kelela will not guess one.
          </p>
        </div>
        <Button onClick={openAdd}>
          <Icon name="Plus" size={16} className="h-4 w-4" />
          Add event
        </Button>
      </div>

      {actionError ? (
        <Alert tone="caution" title="That did not work">
          {actionError}
        </Alert>
      ) : null}

      {loading ? (
        <LoadingBlock label="Loading the timeline" />
      ) : error ? (
        <Alert tone="caution" title="Could not load the timeline">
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
      ) : events && events.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="No events recorded yet"
          description="Add the first event whenever you are ready. Nothing has to be added all at once."
          action={{ label: "Add an event", onClick: openAdd }}
        />
      ) : (
        <ol className="space-y-3">
          {(events ?? []).map((event) => (
            <li key={event.id}>
              <Card>
                <CardContent className="space-y-2 p-5 pt-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-ink">
                        {event.title}
                      </h3>
                      <p className="mt-1 text-xs text-subtle">
                        {event.occurred_at
                          ? `Happened on ${formatDate(event.occurred_at)}`
                          : "Date not recorded"}
                        <span aria-hidden="true"> · </span>
                        Entered {formatDate(event.created_at)}
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEdit(event)}
                        aria-label={`Edit event: ${event.title}`}
                      >
                        <Icon name="Pencil" size={14} className="h-3.5 w-3.5" />
                        Edit
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => {
                          setActionError(null);
                          setDeleting(event);
                        }}
                        aria-label={`Delete event: ${event.title}`}
                      >
                        <Icon name="Trash2" size={14} className="h-3.5 w-3.5" />
                        Delete
                      </Button>
                    </div>
                  </div>
                  {event.description ? (
                    <p className="text-sm leading-relaxed text-body">
                      {event.description}
                    </p>
                  ) : null}
                </CardContent>
              </Card>
            </li>
          ))}
        </ol>
      )}

      <p className="text-xs text-subtle">
        {events ? pluralise(events.length, "event") : ""}
      </p>

      <TimelineEventDialog
        open={dialogOpen}
        initial={editing}
        busy={busy}
        error={actionError}
        onClose={() => {
          if (busy) return;
          setDialogOpen(false);
          setEditing(null);
        }}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        title="Delete this event?"
        description="This removes the event from your timeline. It cannot be undone."
        confirmLabel="Delete event"
        cancelLabel="Keep it"
        tone="danger"
      >
        <p className="text-sm leading-relaxed text-body">
          {deleting?.title ? `“${deleting.title}”` : "This event"} will be
          removed. Evidence entries that point to it are kept, but will no
          longer be linked to an event.
        </p>
      </ConfirmDialog>
    </div>
  );
}

function TimelineEventDialog({
  open,
  initial,
  busy,
  error,
  onClose,
  onSubmit,
}: {
  open: boolean;
  initial: ApiTimelineEvent | null;
  busy: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (input: TimelineEventInput) => void;
}) {
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [occurred, setOccurred] = React.useState("");

  React.useEffect(() => {
    if (!open) return;
    setTitle(initial?.title ?? "");
    setDescription(initial?.description ?? "");
    setOccurred(toDateInputValue(initial?.occurred_at ?? null));
  }, [open, initial]);

  const canSubmit = title.trim().length > 0 && !busy;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit) return;
    onSubmit({
      title: title.trim(),
      description: description.trim(),
      occurred_at: fromDateInputValue(occurred),
    });
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={initial ? "Edit event" : "Add an event"}
      description="Only what you write here is saved to your case."
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="timeline-event-form"
            disabled={!canSubmit}
            aria-busy={busy}
          >
            {busy ? (
              <Icon name="RefreshCw" size={16} className="h-4 w-4 animate-spin" />
            ) : null}
            {initial ? "Save changes" : "Add event"}
          </Button>
        </>
      }
    >
      <form id="timeline-event-form" className="space-y-4" onSubmit={handleSubmit}>
        {error ? (
          <Alert tone="caution" title="That did not work">
            {error}
          </Alert>
        ) : null}

        <Field label="What happened" htmlFor="timeline-title">
          <Input
            id="timeline-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="A short description you will recognise"
            maxLength={200}
          />
        </Field>

        <Field
          label="When it happened (optional)"
          htmlFor="timeline-date"
          helper="Leave blank if you are unsure."
        >
          <Input
            id="timeline-date"
            type="date"
            value={occurred}
            onChange={(event) => setOccurred(event.target.value)}
          />
        </Field>

        <Field label="Details (optional)" htmlFor="timeline-description">
          <Textarea
            id="timeline-description"
            value={description}
            onChange={(event) => setDescription(event.target.value.slice(0, 5000))}
            rows={4}
            placeholder="Add anything you want to remember about this event."
          />
        </Field>
      </form>
    </Dialog>
  );
}

function LoadingBlock({ label }: { label: string }) {
  return (
    <div
      className="h-24 animate-pulse rounded-2xl border border-line bg-surface-2/60"
      role="status"
    >
      <span className="sr-only">{label}</span>
    </div>
  );
}

function loadMessage(cause: unknown): string {
  if (isSessionExpired(cause)) {
    return "Your session has expired. Please sign in again.";
  }
  return "Kelela could not load the timeline. Please try again.";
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
