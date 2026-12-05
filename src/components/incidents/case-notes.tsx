"use client";

import * as React from "react";
import { NotebookPen } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ConfirmDialog, Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Field, Textarea } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { ApiError, notesApi } from "@/lib/api";
import type { ApiNote } from "@/lib/api";
import {
  firstValidationMessage,
  isSessionExpired,
} from "@/lib/case";
import { formatDateTime, pluralise } from "@/lib/format";

const MAX_NOTE_LENGTH = 5000;

export function CaseNotes({ incidentId }: { incidentId: string }) {
  const [notes, setNotes] = React.useState<ApiNote[] | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [reloadKey, setReloadKey] = React.useState(0);

  const [draft, setDraft] = React.useState("");
  const [adding, setAdding] = React.useState(false);
  const [actionError, setActionError] = React.useState<string | null>(null);

  const [editing, setEditing] = React.useState<ApiNote | null>(null);
  const [editText, setEditText] = React.useState("");
  const [savingEdit, setSavingEdit] = React.useState(false);
  const [deleting, setDeleting] = React.useState<ApiNote | null>(null);
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    notesApi
      .list(incidentId)
      .then((result) => {
        if (active) setNotes(result.items);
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

  async function handleAdd(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft.trim() || adding) return;
    setAdding(true);
    setActionError(null);
    try {
      await notesApi.create(incidentId, draft.trim());
      setDraft("");
      setReloadKey((key) => key + 1);
    } catch (cause) {
      setActionError(describeActionError(cause));
    } finally {
      setAdding(false);
    }
  }

  const openEdit = (note: ApiNote) => {
    setEditing(note);
    setEditText(note.content);
    setActionError(null);
  };

  async function handleSaveEdit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing || !editText.trim() || savingEdit) return;
    setSavingEdit(true);
    setActionError(null);
    try {
      await notesApi.update(incidentId, editing.id, editText.trim());
      setEditing(null);
      setReloadKey((key) => key + 1);
    } catch (cause) {
      setActionError(describeActionError(cause));
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    setBusy(true);
    setActionError(null);
    try {
      await notesApi.remove(incidentId, deleting.id);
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
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-ink">
          Private notes
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-body">
          Notes are only visible to you. They are kept out of an exported report
          unless you explicitly choose to include them at export time.
        </p>
      </div>

      <Alert tone="note" title="These notes are private">
        Nothing here is shared, sent, or added to a report automatically. You
        decide if and when notes are included.
      </Alert>

      {actionError ? (
        <Alert tone="caution" title="That did not work">
          {actionError}
        </Alert>
      ) : null}

      <Card>
        <CardContent className="p-5 pt-5">
          <form className="space-y-3" onSubmit={handleAdd}>
            <Field label="Add a note" htmlFor="new-note">
              <Textarea
                id="new-note"
                value={draft}
                onChange={(event) =>
                  setDraft(event.target.value.slice(0, MAX_NOTE_LENGTH))
                }
                rows={4}
                placeholder="Write anything you want to keep private to yourself."
              />
            </Field>
            <div className="flex justify-end">
              <Button
                type="submit"
                disabled={!draft.trim() || adding}
                aria-busy={adding}
              >
                {adding ? (
                  <Icon
                    name="RefreshCw"
                    size={16}
                    className="h-4 w-4 animate-spin"
                  />
                ) : (
                  <Icon name="Plus" size={16} className="h-4 w-4" />
                )}
                Save note
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {loading ? (
        <div
          className="h-24 animate-pulse rounded-2xl border border-line bg-surface-2/60"
          role="status"
        >
          <span className="sr-only">Loading notes</span>
        </div>
      ) : error ? (
        <Alert tone="caution" title="Could not load your notes">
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
      ) : notes && notes.length === 0 ? (
        <EmptyState
          icon={NotebookPen}
          title="No notes yet"
          description="Notes are optional. Add one whenever it would help to write something down."
        />
      ) : (
        <ul className="space-y-3">
          {(notes ?? []).map((note) => (
            <li key={note.id}>
              <Card>
                <CardContent className="space-y-3 p-5 pt-5">
                  <p className="text-sm leading-relaxed whitespace-pre-wrap text-body">
                    {note.content}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
                    <span className="text-xs text-subtle">
                      Added {formatDateTime(note.created_at)}
                      {note.updated_at !== note.created_at
                        ? ` · edited ${formatDateTime(note.updated_at)}`
                        : ""}
                    </span>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEdit(note)}
                      >
                        <Icon name="Pencil" size={14} className="h-3.5 w-3.5" />
                        Edit
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => {
                          setActionError(null);
                          setDeleting(note);
                        }}
                      >
                        <Icon name="Trash2" size={14} className="h-3.5 w-3.5" />
                        Delete
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}

      {notes ? (
        <p className="text-xs text-subtle">{pluralise(notes.length, "note")}</p>
      ) : null}

      <Dialog
        open={editing !== null}
        onClose={() => {
          if (savingEdit) return;
          setEditing(null);
        }}
        title="Edit note"
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => setEditing(null)}
              disabled={savingEdit}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="edit-note-form"
              disabled={!editText.trim() || savingEdit}
              aria-busy={savingEdit}
            >
              {savingEdit ? (
                <Icon
                  name="RefreshCw"
                  size={16}
                  className="h-4 w-4 animate-spin"
                />
              ) : null}
              Save changes
            </Button>
          </>
        }
      >
        <form id="edit-note-form" onSubmit={handleSaveEdit}>
          <Field label="Note" htmlFor="edit-note">
            <Textarea
              id="edit-note"
              value={editText}
              onChange={(event) =>
                setEditText(event.target.value.slice(0, MAX_NOTE_LENGTH))
              }
              rows={5}
            />
          </Field>
        </form>
      </Dialog>

      <ConfirmDialog
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        title="Delete this note?"
        description="This removes the note from your case. It cannot be undone."
        confirmLabel="Delete note"
        cancelLabel="Keep it"
        tone="danger"
      />
    </div>
  );
}

function loadMessage(cause: unknown): string {
  if (isSessionExpired(cause)) {
    return "Your session has expired. Please sign in again.";
  }
  return "Kelela could not load your notes. Please try again.";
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
