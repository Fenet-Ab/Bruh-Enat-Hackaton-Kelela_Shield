"use client";

import * as React from "react";
import { FileText } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Icon } from "@/components/ui/icon";
import {
  ApiError,
  categoryFromApi,
  evidenceTypeFromApi,
  priorityFromApi,
  reportsApi,
  statusFromApi,
} from "@/lib/api";
import type { ApiCaseReport, ApiReportTimelineItem } from "@/lib/api";
import {
  COERCION_LABELS,
  DIGITAL_ABUSE_LABELS,
  EVIDENCE_TYPE_LABELS,
  INCIDENT_CATEGORY_LABELS,
  INCIDENT_STATUS_LABELS,
  PHYSICAL_SAFETY_LABELS,
  PRIORITY_LABELS,
  RESPONSE_URGENCY_LABELS,
  THREAT_CATEGORY_LABELS,
} from "@/lib/constants";
import {
  firstValidationMessage,
  isNotFound,
  isSessionExpired,
} from "@/lib/case";
import { formatDate, formatDateTime } from "@/lib/format";

export function CaseReport({ incidentId }: { incidentId: string }) {
  const [includeNotes, setIncludeNotes] = React.useState(false);
  const [report, setReport] = React.useState<ApiCaseReport | null>(null);
  const [generating, setGenerating] = React.useState(false);
  const [exporting, setExporting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // A preview is invalid as soon as the include-notes choice changes.
  React.useEffect(() => {
    setReport(null);
  }, [includeNotes]);

  async function handlePreview() {
    setGenerating(true);
    setError(null);
    try {
      const result = await reportsApi.preview(incidentId, includeNotes);
      setReport(result);
    } catch (cause) {
      setError(describeReportError(cause));
    } finally {
      setGenerating(false);
    }
  }

  async function handleExport() {
    setExporting(true);
    setError(null);
    try {
      const result = await reportsApi.export(incidentId, includeNotes);
      setReport(result);
      downloadReport(result);
    } catch (cause) {
      setError(describeReportError(cause));
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-ink">
          Case report
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-body">
          Prepare a structured summary of this case using only what you have
          recorded. Kelela does not invent dates, events, or facts. You can
          preview it first, and exporting never shares it with anyone.
        </p>
      </div>

      <Alert tone="info" title="What goes into the report">
        The report gathers your description, timeline, and evidence register, and
        shows any saved assessment clearly labelled as decision support. Your
        private notes stay out unless you choose to include them.
      </Alert>

      <Card>
        <CardContent className="space-y-4 p-5 pt-5">
          <label className="flex items-start gap-3 text-sm text-body">
            <input
              type="checkbox"
              checked={includeNotes}
              onChange={(event) => setIncludeNotes(event.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-line-strong text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-200"
            />
            <span>
              Include my private notes in the report
              <span className="mt-0.5 block text-xs text-subtle">
                Off by default. When on, the notes appear in the export too.
              </span>
            </span>
          </label>

          <div className="flex flex-wrap gap-3">
            <Button onClick={handlePreview} disabled={generating} aria-busy={generating}>
              {generating ? (
                <Icon name="RefreshCw" size={16} className="h-4 w-4 animate-spin" />
              ) : (
                <Icon name="Eye" size={16} className="h-4 w-4" />
              )}
              {report ? "Regenerate preview" : "Generate preview"}
            </Button>
            <Button
              variant="outline"
              onClick={handleExport}
              disabled={exporting}
              aria-busy={exporting}
            >
              {exporting ? (
                <Icon name="RefreshCw" size={16} className="h-4 w-4 animate-spin" />
              ) : (
                <Icon name="Download" size={16} className="h-4 w-4" />
              )}
              Export report
            </Button>
          </div>

          <p className="text-xs text-subtle">
            Exporting downloads a copy to your device and records a plain note
            that a report was exported. It does not send or share anything.
          </p>
        </CardContent>
      </Card>

      {error ? (
        <Alert tone="caution" title="Could not prepare the report">
          {error}
        </Alert>
      ) : null}

      {report ? (
        <ReportPreview report={report} />
      ) : (
        <EmptyState
          icon={FileText}
          title="No preview yet"
          description="Generate a preview to see exactly what would appear in your report before you export it."
          action={{ label: "Generate preview", onClick: handlePreview }}
        />
      )}
    </div>
  );
}

function ReportPreview({ report }: { report: ApiCaseReport }) {
  return (
    <Card>
      <CardContent className="space-y-6 p-6 pt-6">
        <header className="space-y-2 border-b border-line pb-5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="brand">Report preview</Badge>
            <span className="font-mono text-xs text-subtle">
              {report.case_reference}
            </span>
          </div>
          <h3 className="text-xl font-semibold tracking-tight text-ink">
            {report.title}
          </h3>
          <p className="text-xs text-subtle">
            Generated {formatDateTime(report.generated_at)}
          </p>
        </header>

        <section>
          <h4 className="text-sm font-semibold text-ink">Case summary</h4>
          <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
            <SummaryRow
              label="Category"
              value={INCIDENT_CATEGORY_LABELS[categoryFromApi(report.category)]}
            />
            <SummaryRow
              label="Status"
              value={INCIDENT_STATUS_LABELS[statusFromApi(report.status)]}
            />
            <SummaryRow
              label="Priority"
              value={PRIORITY_LABELS[priorityFromApi(report.priority)]}
            />
            <SummaryRow
              label="Started"
              value={
                report.incident_date
                  ? formatDate(report.incident_date)
                  : "Not recorded"
              }
            />
          </dl>
        </section>

        {report.assessment ? (
          <section>
            <h4 className="text-sm font-semibold text-ink">
              Fixed assessment (decision support)
            </h4>
            <p className="mt-1 text-xs text-subtle">
              This was produced by Kelela&rsquo;s assessment and saved with your
              consent. It is not a final judgement.
            </p>
            <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
              {report.assessment.category ? (
                <SummaryRow
                  label="Assessment category"
                  value={THREAT_CATEGORY_LABELS[report.assessment.category]}
                />
              ) : null}
              {report.assessment.digital_abuse_severity ? (
                <SummaryRow
                  label="Digital abuse severity"
                  value={
                    DIGITAL_ABUSE_LABELS[report.assessment.digital_abuse_severity]
                  }
                />
              ) : null}
              {report.assessment.physical_safety_status ? (
                <SummaryRow
                  label="Physical safety"
                  value={
                    PHYSICAL_SAFETY_LABELS[
                      report.assessment.physical_safety_status
                    ]
                  }
                />
              ) : null}
              {report.assessment.coercion_status ? (
                <SummaryRow
                  label="Coercion"
                  value={COERCION_LABELS[report.assessment.coercion_status]}
                />
              ) : null}
              {report.assessment.response_urgency ? (
                <SummaryRow
                  label="Response urgency"
                  value={
                    RESPONSE_URGENCY_LABELS[report.assessment.response_urgency]
                  }
                />
              ) : null}
            </dl>
          </section>
        ) : null}

        <section>
          <h4 className="text-sm font-semibold text-ink">
            Description in your words
          </h4>
          <p className="mt-2 text-sm leading-relaxed whitespace-pre-wrap text-body">
            {report.description || "No description was recorded."}
          </p>
        </section>

        <section>
          <h4 className="text-sm font-semibold text-ink">Timeline</h4>
          {report.timeline.length === 0 ? (
            <p className="mt-2 text-sm text-subtle">No events were recorded.</p>
          ) : (
            <ol className="mt-3 space-y-3">
              {report.timeline.map((item) => (
                <li
                  key={item.id}
                  className="rounded-xl border border-line bg-surface-2/50 p-3.5"
                >
                  <p className="text-xs font-medium text-subtle">
                    {timelineDate(item)}
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-ink">
                    {item.title}
                  </p>
                  {item.description ? (
                    <p className="mt-1 text-sm leading-relaxed text-body">
                      {item.description}
                    </p>
                  ) : null}
                </li>
              ))}
            </ol>
          )}
        </section>

        <section>
          <h4 className="text-sm font-semibold text-ink">
            Evidence register
          </h4>
          <p className="mt-1 text-xs text-subtle">
            These are records about evidence you keep separately. No files are
            stored by Kelela.
          </p>
          {report.evidence.length === 0 ? (
            <p className="mt-2 text-sm text-subtle">
              No evidence entries were registered.
            </p>
          ) : (
            <ul className="mt-3 space-y-3">
              {report.evidence.map((item) => (
                <li
                  key={item.id}
                  className="rounded-xl border border-line bg-surface-2/50 p-3.5"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-medium text-ink">{item.title}</p>
                    <Badge tone="neutral">
                      {EVIDENCE_TYPE_LABELS[evidenceTypeFromApi(item.evidence_type)]}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-subtle">
                    {item.occurred_at
                      ? `Dated ${formatDate(item.occurred_at)}`
                      : "No date recorded"}
                  </p>
                  {item.description ? (
                    <p className="mt-1 text-sm leading-relaxed text-body">
                      {item.description}
                    </p>
                  ) : null}
                  {item.original_location ? (
                    <p className="mt-1 text-xs text-subtle">
                      Kept at: {item.original_location}
                    </p>
                  ) : null}
                  {item.sha256_hash ? (
                    <p className="mt-1 font-mono text-xs break-all text-subtle">
                      SHA-256: {item.sha256_hash}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </section>

        {report.notes_included ? (
          <section>
            <h4 className="text-sm font-semibold text-ink">
              Private notes (included)
            </h4>
            {report.notes.length === 0 ? (
              <p className="mt-2 text-sm text-subtle">No notes to include.</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {report.notes.map((note) => (
                  <li
                    key={note.id}
                    className="rounded-xl border border-line bg-surface-2/50 p-3.5"
                  >
                    <p className="text-xs text-subtle">
                      Added {formatDateTime(note.created_at)}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed whitespace-pre-wrap text-body">
                      {note.content}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ) : null}

        <section className="rounded-xl border border-brand-100 bg-brand-50/50 p-4">
          <h4 className="text-sm font-semibold text-ink">Disclaimer</h4>
          <p className="mt-1.5 text-sm leading-relaxed text-body">
            {report.disclaimer}
          </p>
          {report.limitations.length > 0 ? (
            <>
              <h4 className="mt-4 text-sm font-semibold text-ink">
                Limitations
              </h4>
              <ul className="mt-1.5 space-y-1.5">
                {report.limitations.map((item) => (
                  <li
                    key={item}
                    className="flex gap-2.5 text-sm leading-relaxed text-body"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-400"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </section>
      </CardContent>
    </Card>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-subtle">
        {label}
      </dt>
      <dd className="mt-0.5 text-ink">{value}</dd>
    </div>
  );
}

function timelineDate(item: ApiReportTimelineItem): string {
  return item.occurred_known && item.occurred_at
    ? `Happened on ${formatDate(item.occurred_at)}`
    : "Date not recorded";
}

/** Build a plain-text export and trigger a local download. */
function downloadReport(report: ApiCaseReport) {
  const text = reportToText(report);
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${report.case_reference}.txt`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

function reportToText(report: ApiCaseReport): string {
  const lines: string[] = [];
  const push = (...values: string[]) => lines.push(...values);

  push("KELELA CASE REPORT", "===================", "");
  push(`Reference: ${report.case_reference}`);
  push(`Generated: ${formatDateTime(report.generated_at)}`);
  push(`Title: ${report.title}`);
  push(`Category: ${INCIDENT_CATEGORY_LABELS[categoryFromApi(report.category)]}`);
  push(`Status: ${INCIDENT_STATUS_LABELS[statusFromApi(report.status)]}`);
  push(`Priority: ${PRIORITY_LABELS[priorityFromApi(report.priority)]}`);
  push(
    `Started: ${
      report.incident_date ? formatDate(report.incident_date) : "Not recorded"
    }`,
  );
  push("");

  if (report.assessment) {
    push("ASSESSMENT (decision support, saved with consent)");
    const a = report.assessment;
    if (a.category)
      push(`- Category: ${THREAT_CATEGORY_LABELS[a.category]}`);
    if (a.digital_abuse_severity)
      push(`- Digital abuse severity: ${DIGITAL_ABUSE_LABELS[a.digital_abuse_severity]}`);
    if (a.physical_safety_status)
      push(`- Physical safety: ${PHYSICAL_SAFETY_LABELS[a.physical_safety_status]}`);
    if (a.coercion_status)
      push(`- Coercion: ${COERCION_LABELS[a.coercion_status]}`);
    if (a.response_urgency)
      push(`- Response urgency: ${RESPONSE_URGENCY_LABELS[a.response_urgency]}`);
    push("");
  }

  push("DESCRIPTION");
  push(report.description || "No description was recorded.");
  push("");

  push("TIMELINE");
  if (report.timeline.length === 0) {
    push("No events were recorded.");
  } else {
    for (const item of report.timeline) {
      push(`- ${timelineDate(item)}: ${item.title}`);
      if (item.description) push(`  ${item.description}`);
    }
  }
  push("");

  push("EVIDENCE REGISTER");
  if (report.evidence.length === 0) {
    push("No evidence entries were registered.");
  } else {
    for (const item of report.evidence) {
      push(
        `- ${item.title} (${EVIDENCE_TYPE_LABELS[evidenceTypeFromApi(item.evidence_type)]})`,
      );
      if (item.occurred_at) push(`  Dated: ${formatDate(item.occurred_at)}`);
      if (item.description) push(`  ${item.description}`);
      if (item.original_location) push(`  Kept at: ${item.original_location}`);
      if (item.sha256_hash) push(`  SHA-256: ${item.sha256_hash}`);
    }
  }
  push("");

  if (report.notes_included) {
    push("PRIVATE NOTES (included by choice)");
    if (report.notes.length === 0) {
      push("No notes to include.");
    } else {
      for (const note of report.notes) {
        push(`- ${formatDateTime(note.created_at)}`);
        push(`  ${note.content}`);
      }
    }
    push("");
  }

  push("DISCLAIMER");
  push(report.disclaimer);
  push("");
  if (report.limitations.length > 0) {
    push("LIMITATIONS");
    for (const item of report.limitations) push(`- ${item}`);
    push("");
  }

  return lines.join("\n");
}

function describeReportError(cause: unknown): string {
  if (isSessionExpired(cause)) {
    return "Your session has expired. Please sign in again.";
  }
  if (isNotFound(cause)) {
    return "This case could not be found.";
  }
  if (cause instanceof ApiError && cause.status === 429) {
    return "Too many requests just now. Please wait a moment and try again.";
  }
  const validation = firstValidationMessage(cause);
  if (validation) return validation;
  return "Kelela could not prepare the report. Please try again.";
}
