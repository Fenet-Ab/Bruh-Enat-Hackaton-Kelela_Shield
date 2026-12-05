"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/auth-provider";
import { Alert } from "@/components/ui/alert";
import { Button, buttonClasses } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import {
  ApiError,
  CATEGORY_TO_API,
  THREAT_TO_INCIDENT_CATEGORY,
  incidentsApi,
} from "@/lib/api";
import type { ApiIncidentCategory } from "@/lib/api";
import {
  COERCION_LABELS,
  DIGITAL_ABUSE_LABELS,
  INCIDENT_CATEGORY_LABELS,
  PHYSICAL_SAFETY_LABELS,
  RESPONSE_URGENCY_LABELS,
  THREAT_CATEGORY_LABELS,
} from "@/lib/constants";
import type { ActionBridgeAnalysis, IncidentCategory } from "@/types";

const CATEGORY_ORDER = Object.keys(INCIDENT_CATEGORY_LABELS) as IncidentCategory[];
const DESCRIPTION_MAX = 10000;

/**
 * Explicit, consent-gated flow for turning an ActionBridge assessment into a
 * case. Nothing is saved until the user confirms, and the walked-through
 * description is never carried across automatically — only what is shown here
 * is stored.
 */
export function CreateCaseFromAssessmentDialog({
  open,
  analysis,
  onClose,
}: {
  open: boolean;
  analysis: ActionBridgeAnalysis | null;
  onClose: () => void;
}) {
  const { status: authStatus } = useAuth();
  const router = useRouter();

  const [title, setTitle] = React.useState("");
  const [category, setCategory] = React.useState<ApiIncidentCategory>("unclear");
  const [description, setDescription] = React.useState("");
  const [working, setWorking] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const defaultCategory: IncidentCategory = analysis
    ? THREAT_TO_INCIDENT_CATEGORY[analysis.category]
    : "unclear";

  React.useEffect(() => {
    if (!open) return;
    setTitle(analysis ? THREAT_CATEGORY_LABELS[analysis.category] : "");
    setCategory(CATEGORY_TO_API[defaultCategory]);
    setDescription("");
    setError(null);
    setWorking(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, analysis]);

  const canSubmit =
    authStatus === "authenticated" && title.trim().length > 0 && !working;

  const handleClose = () => {
    if (working) return;
    onClose();
  };

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit || !analysis) return;
    setWorking(true);
    setError(null);
    try {
      const created = await incidentsApi.create({
        title: title.trim(),
        description: description.trim(),
        category,
        incident_date: null,
        assessment_category: analysis.category,
        digital_abuse_severity: analysis.digital_abuse_severity,
        physical_safety_status: analysis.physical_safety_status,
        coercion_status: analysis.coercion_status,
        response_urgency: analysis.response_urgency,
        assessment_mode: analysis.analysis_mode,
      });
      onClose();
      router.push(`/incidents/${created.id}`);
    } catch (cause) {
      setError(describeCreateError(cause));
      setWorking(false);
    }
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      title="Save this assessment as a case?"
      description="A case is a private record you keep in your account. Nothing has been saved yet — this only happens if you confirm."
      className="max-w-xl"
      footer={
        authStatus === "authenticated" ? (
          <>
            <Button variant="outline" onClick={handleClose} disabled={working}>
              Cancel
            </Button>
            <Button
              type="submit"
              form="create-case-from-assessment-form"
              disabled={!canSubmit}
              aria-busy={working}
            >
              {working ? (
                <Icon
                  name="RefreshCw"
                  size={16}
                  className="h-4 w-4 animate-spin"
                />
              ) : null}
              Save as a case
            </Button>
          </>
        ) : (
          <Button variant="outline" onClick={handleClose}>
            Close
          </Button>
        )
      }
    >
      {authStatus === "anonymous" ? (
        <div className="space-y-4">
          <Alert tone="info" title="Sign in to save a case">
            Saving a case needs an account so it can stay private to you. You
            can also keep using Kelela without saving anything.
          </Alert>
          <Link
            href={`/sign-in?next=${encodeURIComponent("/actionbridge")}`}
            className={buttonClasses("primary", "md")}
          >
            <Icon name="LogOut" size={16} className="h-4 w-4 rotate-180" />
            Sign in to continue
          </Link>
        </div>
      ) : (
        <form
          id="create-case-from-assessment-form"
          className="space-y-4"
          onSubmit={handleSubmit}
        >
          {error ? (
            <Alert tone="caution" title="Could not save the case">
              {error}
            </Alert>
          ) : null}

          <div className="rounded-xl border border-line bg-surface-2/60 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-subtle">
              What will be saved
            </p>
            <ul className="mt-2.5 space-y-1.5 text-sm text-body">
              <li>The case title and category you set below.</li>
              {analysis ? (
                <li>
                  The assessment snapshot, clearly labelled as decision support:
                  category, severity, physical safety, coercion, and urgency.
                </li>
              ) : null}
              <li>Any description you choose to write below.</li>
            </ul>
            <p className="mt-2.5 text-xs text-subtle">
              Your typed description from the walkthrough is not carried over.
              Only what you enter here is stored.
            </p>
          </div>

          <Field label="Case title" htmlFor="assessment-case-title">
            <Input
              id="assessment-case-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="A short name you will recognise"
              maxLength={200}
            />
          </Field>

          <Field
            label="Situation category"
            htmlFor="assessment-case-category"
            helper="A suggestion based on the assessment. Change it if it does not fit."
          >
            <Select
              id="assessment-case-category"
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

          <Field label="Description (optional)" htmlFor="assessment-case-description">
            <Textarea
              id="assessment-case-description"
              value={description}
              onChange={(event) =>
                setDescription(event.target.value.slice(0, DESCRIPTION_MAX))
              }
              rows={4}
              placeholder="Add anything you want to keep with this case. You can also do this later."
            />
          </Field>

          {analysis ? (
            <div className="rounded-xl border border-line bg-surface-2/60 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-subtle">
                Assessment snapshot (decision support)
              </p>
              <dl className="mt-2.5 grid gap-2 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-subtle">Category</dt>
                  <dd className="text-ink">
                    {THREAT_CATEGORY_LABELS[analysis.category]}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-subtle">Digital abuse severity</dt>
                  <dd className="text-ink">
                    {DIGITAL_ABUSE_LABELS[analysis.digital_abuse_severity]}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-subtle">Physical safety</dt>
                  <dd className="text-ink">
                    {PHYSICAL_SAFETY_LABELS[analysis.physical_safety_status]}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-subtle">Coercion</dt>
                  <dd className="text-ink">
                    {COERCION_LABELS[analysis.coercion_status]}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-subtle">Response urgency</dt>
                  <dd className="text-ink">
                    {RESPONSE_URGENCY_LABELS[analysis.response_urgency]}
                  </dd>
                </div>
              </dl>
            </div>
          ) : null}
        </form>
      )}
    </Dialog>
  );
}

function describeCreateError(cause: unknown): string {
  if (cause instanceof ApiError && cause.status === 401) {
    return "Your session has expired. Please sign in again.";
  }
  if (cause instanceof ApiError && cause.status === 429) {
    return "Too many requests just now. Please wait a moment and try again.";
  }
  const validation = cause instanceof ApiError ? cause.details[0]?.message : null;
  if (validation) return validation;
  return "Kelela could not save the case. Please try again.";
}
