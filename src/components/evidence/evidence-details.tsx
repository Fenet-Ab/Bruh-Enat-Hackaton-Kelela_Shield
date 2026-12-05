"use client";

import * as React from "react";
import Link from "next/link";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog, Dialog } from "@/components/ui/dialog";
import { Icon } from "@/components/ui/icon";
import { evidenceTypeLabel } from "@/components/evidence/evidence-list";
import { getIncidentById } from "@/data/incidents";
import { formatDateTime, formatFileSize } from "@/lib/format";
import type { EvidenceItem } from "@/types";

export function EvidenceDetails({
  item,
  onRemove,
}: {
  item: EvidenceItem;
  onRemove: (id: string) => void;
}) {
  const [exportOpen, setExportOpen] = React.useState(false);
  const [removeOpen, setRemoveOpen] = React.useState(false);
  const linkedIncident = item.linkedIncidentId
    ? getIncidentById(item.linkedIncidentId)
    : undefined;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="truncate text-base font-semibold text-ink">
            {item.name}
          </h2>
          <p className="mt-1 text-xs text-subtle">
            {evidenceTypeLabel(item.type)} · {formatFileSize(item.sizeBytes)}
          </p>
        </div>
        <Badge tone={item.isSample ? "lavender" : "brand"}>
          {item.isSample ? "Sample item" : "Added this session"}
        </Badge>
      </div>

      <dl className="grid gap-4 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-subtle">
            Added
          </dt>
          <dd className="mt-1 text-ink">{formatDateTime(item.addedAt)}</dd>
        </div>
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-subtle">
            File type
          </dt>
          <dd className="mt-1 break-all text-ink">{item.mimeType}</dd>
        </div>
      </dl>

      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-subtle">
          Description
        </p>
        <p className="mt-1.5 text-sm leading-relaxed text-body">
          {item.description}
        </p>
      </div>

      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-subtle">
          Linked record
        </p>
        {linkedIncident ? (
          <Link
            href={`/incidents/${linkedIncident.id}`}
            className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 hover:text-brand-800"
          >
            {linkedIncident.reference} — {linkedIncident.title}
            <Icon name="ArrowRight" size={14} className="h-3.5 w-3.5" />
          </Link>
        ) : (
          <p className="mt-1.5 text-sm text-subtle">
            Not linked to an incident record.
          </p>
        )}
      </div>

      {/* Integrity placeholder */}
      <div className="rounded-xl border border-line bg-surface-2/60 p-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-medium uppercase tracking-wide text-subtle">
            Integrity status
          </p>
          <Badge tone="caution">Not verified</Badge>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-body">
          Kelela does not yet check, hash, or certify any item. In this phase
          there is no verification of file contents, timestamps, or authorship.
        </p>
      </div>

      <Alert tone="critical" title="This is not a secure evidence-storage service">
        In this phase nothing here is encrypted, backed up, immutable, or
        verified. Do not rely on this interface to preserve something you may
        need later. Keep your own copies using a method you trust.
      </Alert>

      <div className="flex flex-wrap gap-3 border-t border-line pt-5">
        <Button variant="outline" onClick={() => setExportOpen(true)}>
          <Icon name="Download" size={16} className="h-4 w-4" />
          Export this record
        </Button>
        <Button variant="danger" onClick={() => setRemoveOpen(true)}>
          <Icon name="Trash2" size={16} className="h-4 w-4" />
          Remove from list
        </Button>
      </div>

      <Dialog
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        title="Export is not available yet"
        description="This control exists so the interface is honest about what it will do later."
        footer={
          <Button variant="outline" onClick={() => setExportOpen(false)}>
            Close
          </Button>
        }
      >
        <p className="text-sm leading-relaxed text-body">
          Exporting a packaged record — for example a PDF summary with a file
          list and timestamps — is planned for a later phase. It is not
          implemented here, so no file has been created.
        </p>
      </Dialog>

      <ConfirmDialog
        open={removeOpen}
        onClose={() => setRemoveOpen(false)}
        onConfirm={() => {
          onRemove(item.id);
          setRemoveOpen(false);
        }}
        title="Remove this item from the list?"
        description="This only affects the list shown in this browser session."
        confirmLabel="Remove"
        tone="danger"
      >
        <p className="text-sm leading-relaxed text-body">
          Removing an item here does not delete anything from your device. It
          only changes the demonstration list shown in this session.
        </p>
      </ConfirmDialog>
    </div>
  );
}
