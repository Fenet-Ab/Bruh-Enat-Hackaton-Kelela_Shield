"use client";

import * as React from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label, Textarea } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import {
  EVIDENCE_TYPE_GUIDANCE,
  formatBytes,
  inferEvidenceType,
  MAX_EVIDENCE_BYTES,
  validateEvidenceFile,
} from "@/lib/evidence";
import type { EvidenceItem } from "@/types";

export function EvidenceUploadPanel({
  onAdd,
}: {
  onAdd: (item: EvidenceItem) => void;
}) {
  const [file, setFile] = React.useState<File | null>(null);
  const [description, setDescription] = React.useState("");
  const [acknowledged, setAcknowledged] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const next = event.target.files?.[0] ?? null;
    setError(null);
    setAcknowledged(false);

    if (!next) {
      setFile(null);
      return;
    }

    const validation = validateEvidenceFile(next);
    if (!validation.ok) {
      setError(validation.reason);
      setFile(null);
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    // Only file metadata is read. The file itself is never opened or sent.
    setFile(next);
  };

  const resetSelection = () => {
    setFile(null);
    setDescription("");
    setAcknowledged(false);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleAdd = () => {
    if (!file || !acknowledged) return;

    onAdd({
      id: `ev-local-${Date.now()}`,
      name: file.name,
      type: inferEvidenceType(file.type),
      mimeType: file.type || "application/octet-stream",
      sizeBytes: file.size,
      addedAt: new Date().toISOString(),
      description:
        description.trim() ||
        "Added during this browser session. Not stored or preserved.",
      integrity: "not-verified",
      isSample: false,
    });

    resetSelection();
  };

  return (
    <div className="space-y-5 rounded-2xl border border-line bg-surface p-6 shadow-soft">
      <div className="space-y-1.5">
        <h2 className="text-base font-semibold text-ink">
          Add a supporting file
        </h2>
        <p className="text-sm leading-relaxed text-body">
          In this phase the control only previews a file locally. Nothing is
          uploaded, transmitted, encrypted, or stored.
        </p>
      </div>

      <Alert tone="critical" title="Do not add intimate or sexual images">
        Never add intimate images, sexual images, or any content involving
        minors. Kelela must not become a place where such material is kept.
        You do not need to provide this kind of content to get help.
      </Alert>

      <div className="rounded-xl border border-dashed border-line-strong bg-surface-2/50 p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-ink">Choose a file</p>
            <ul className="space-y-1 text-xs text-subtle">
              {EVIDENCE_TYPE_GUIDANCE.map((line) => (
                <li key={line} className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="h-1 w-1 rounded-full bg-line-strong"
                  />
                  {line}
                </li>
              ))}
              <li className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="h-1 w-1 rounded-full bg-line-strong"
                />
                Maximum size: {formatBytes(MAX_EVIDENCE_BYTES)}
              </li>
            </ul>
          </div>

          <div className="flex shrink-0 flex-col items-stretch gap-2">
            <input
              ref={inputRef}
              id="evidence-file"
              type="file"
              onChange={handleFileChange}
              accept="image/*,audio/*,text/plain,application/pdf"
              className="sr-only"
            />
            <label
              htmlFor="evidence-file"
              className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-line-strong bg-surface px-5 text-sm font-medium text-ink transition-colors hover:bg-surface-2"
            >
              <Icon name="Upload" size={16} className="h-4 w-4 text-brand-700" />
              Browse files
            </label>
            {file ? (
              <Button variant="ghost" size="sm" onClick={resetSelection}>
                Clear selection
              </Button>
            ) : null}
          </div>
        </div>

        {error ? (
          <p role="alert" className="mt-4 text-xs text-critical-600">
            {error}
          </p>
        ) : null}

        {file ? (
          <div className="mt-4 space-y-4 border-t border-line pt-4">
            <div className="flex items-start gap-3 rounded-xl border border-line bg-surface p-3.5">
              <Icon
                name="FileText"
                size={16}
                className="mt-0.5 h-4 w-4 shrink-0 text-brand-600"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-ink">
                  {file.name}
                </p>
                <p className="mt-0.5 text-xs text-subtle">
                  {formatBytes(file.size)} ·{" "}
                  {file.type || "unknown file type"} · preview only
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="evidence-description">
                Short description (optional)
              </Label>
              <Textarea
                id="evidence-description"
                rows={2}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="For example: screenshot of the messages sent on 18 November."
              />
            </div>

            <div className="flex items-start gap-3">
              <Checkbox
                id="evidence-acknowledgement"
                checked={acknowledged}
                onCheckedChange={setAcknowledged}
                className="mt-0.5"
              />
              <label
                htmlFor="evidence-acknowledgement"
                className="cursor-pointer text-sm leading-relaxed text-body"
              >
                I confirm this file does not contain intimate or sexual imagery,
                or any content involving minors, and I understand it will only
                be listed in this browser session and not stored.
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button onClick={handleAdd} disabled={!acknowledged}>
                <Icon name="Plus" size={16} className="h-4 w-4" />
                Add to list (this session only)
              </Button>
              <p className="text-xs text-subtle">
                Added items disappear when the page is reloaded.
              </p>
            </div>
          </div>
        ) : null}
      </div>

      <p className="flex items-start gap-2 text-xs leading-relaxed text-subtle">
        <Icon name="Info" size={14} className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        Guidance about links, messages, and platform reports can be requested
        without saving any file at all.
      </p>
    </div>
  );
}
