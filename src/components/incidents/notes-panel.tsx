"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { formatDateTime } from "@/lib/format";
import { demoUser } from "@/data/demo-user";
import type { IncidentNote } from "@/types";

/**
 * Notes panel.
 *
 * A note written here exists only in this browser session and is clearly
 * labelled as unsaved. This is deliberate: Phase 1 has no storage.
 */
export function NotesPanel({ notes }: { notes: IncidentNote[] }) {
  const [items, setItems] = React.useState<IncidentNote[]>(notes);
  const [draft, setDraft] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);

  const handleAdd = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const body = draft.trim();

    if (body.length < 3) {
      setError("Write at least a few characters before adding a note.");
      return;
    }

    setItems((current) => [
      ...current,
      {
        id: `note-local-${Date.now()}`,
        createdAt: new Date().toISOString(),
        author: `${demoUser.name} (this session)`,
        body,
      },
    ]);
    setDraft("");
    setError(null);
  };

  return (
    <div className="space-y-5">
      {items.length === 0 ? (
        <p className="text-sm text-subtle">
          No notes yet. Notes are optional and are never required to use Kelela.
        </p>
      ) : (
        <ul className="space-y-3">
          {items.map((note) => (
            <li
              key={note.id}
              className="rounded-xl border border-line bg-surface-2/60 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold text-ink">{note.author}</p>
                <time
                  dateTime={note.createdAt}
                  className="text-xs text-subtle"
                >
                  {formatDateTime(note.createdAt)}
                </time>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-body">
                {note.body}
              </p>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={handleAdd} className="space-y-3">
        <label
          htmlFor="new-note"
          className="block text-sm font-medium text-ink"
        >
          Add a note
        </label>
        <Textarea
          id="new-note"
          value={draft}
          rows={3}
          onChange={(event) => {
            setDraft(event.target.value);
            if (error) setError(null);
          }}
          placeholder="Write something you want to remember about this record."
          aria-describedby="new-note-help"
          aria-invalid={error ? true : undefined}
        />
        {error ? (
          <p role="alert" className="text-xs text-critical-600">
            {error}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p id="new-note-help" className="text-xs leading-relaxed text-subtle">
            Notes stay in this browser session only and are not saved to any
            account.
          </p>
          <Button type="submit" variant="outline" size="sm">
            <Icon name="Plus" size={14} className="h-3.5 w-3.5" />
            Add note
          </Button>
        </div>
      </form>
    </div>
  );
}
