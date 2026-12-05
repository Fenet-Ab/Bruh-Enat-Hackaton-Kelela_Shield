"use client";

import { Alert } from "@/components/ui/alert";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { situationOptions } from "@/data/actionbridge";
import {
  COERCION_DESCRIPTIONS,
  COERCION_LABELS,
  DIGITAL_ABUSE_DESCRIPTIONS,
  DIGITAL_ABUSE_LABELS,
  PHYSICAL_SAFETY_DESCRIPTIONS,
  PHYSICAL_SAFETY_LABELS,
  RECOMMENDATION_CATEGORY_LABELS,
  RESPONSE_URGENCY_DESCRIPTIONS,
  RESPONSE_URGENCY_LABELS,
  RISK_LEVEL_LABELS,
  THREAT_CATEGORY_LABELS,
} from "@/lib/constants";
import { cn } from "@/lib/utils";
import type {
  ActionBridgeAnalysis,
  ActionBridgeDraft,
  CoercionStatus,
  DigitalAbuseSeverity,
  LanguageCode,
  PhysicalSafetyStatus,
  ResponseUrgency,
  RiskLevel,
} from "@/types";

const languageLabels: Record<LanguageCode, string> = {
  am: "Amharic",
  en: "English",
  mixed: "Amharish (mixed)",
  other: "Other",
};

const indicatorTone: Record<RiskLevel, BadgeTone> = {
  low: "safe",
  moderate: "caution",
  high: "critical",
  urgent: "critical",
  uncertain: "neutral",
};

const digitalTone: Record<DigitalAbuseSeverity, BadgeTone> = {
  low: "safe",
  moderate: "caution",
  high: "critical",
  uncertain: "neutral",
};

const physicalTone: Record<PhysicalSafetyStatus, BadgeTone> = {
  no_indication: "safe",
  possible_concern: "caution",
  immediate_danger: "critical",
  uncertain: "neutral",
};

const coercionTone: Record<CoercionStatus, BadgeTone> = {
  none_detected: "safe",
  possible_coercion: "caution",
  active_coercion: "caution",
  uncertain: "neutral",
};

const urgencyTone: Record<ResponseUrgency, BadgeTone> = {
  routine: "neutral",
  prompt: "caution",
  urgent: "critical",
};

/**
 * One of the four independent risk dimensions. They are deliberately shown
 * separately so a serious digital threat is never presented as a physical one.
 */
function DimensionCard({
  icon,
  label,
  value,
  description,
  tone,
}: {
  icon: string;
  label: string;
  value: string;
  description: string;
  tone: BadgeTone;
}) {
  return (
    <Card>
      <CardContent className="space-y-3 p-6 pt-6">
        <div className="flex items-start justify-between gap-3">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-subtle">
            <Icon name={icon} size={14} className="h-3.5 w-3.5 text-brand-600" />
            {label}
          </p>
          <Badge tone={tone}>{value}</Badge>
        </div>
        <p className="text-sm leading-relaxed text-body">{description}</p>
      </CardContent>
    </Card>
  );
}

function DescribedCard({ draft }: { draft: ActionBridgeDraft }) {
  const situation = situationOptions.find(
    (option) => option.id === draft.situationId,
  );

  return (
    <Card>
      <CardContent className="space-y-3 p-6 pt-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-subtle">
          What you told Kelela
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {situation ? (
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-brand-50 px-3 py-1 text-xs font-medium text-brand-800">
              <Icon name={situation.icon} size={13} className="h-3.5 w-3.5" />
              {situation.title}
            </span>
          ) : null}
          <span className="rounded-full border border-line bg-surface-2 px-3 py-1 text-xs text-subtle">
            Language: {languageLabels[draft.language]}
          </span>
        </div>
        {draft.description.trim() ? (
          <blockquote className="rounded-xl border border-line bg-surface-2/60 p-4 text-sm leading-relaxed text-body">
            {draft.description.trim()}
          </blockquote>
        ) : (
          <p className="text-sm text-subtle">
            No description was provided. That is fine — the guidance below still
            applies.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

export function StepAssessment({
  draft,
  analysis,
  loading,
  error,
  onRetry,
  onRevise,
}: {
  draft: ActionBridgeDraft;
  analysis: ActionBridgeAnalysis | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onRevise: () => void;
}) {
  if (loading) {
    return (
      <div className="space-y-6" aria-busy="true" aria-live="polite">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700">
            <Icon name="Sparkles" size={14} className="h-3.5 w-3.5" />
            Analysing what you described
          </span>
          <h2 className="text-lg font-semibold tracking-tight text-ink">
            Reviewing your description
          </h2>
          <p className="text-sm leading-relaxed text-body">
            Kelela is checking your description against its safety rules. This
            usually takes a few seconds.
          </p>
        </div>

        <div className="space-y-4">
          {[0, 1, 2].map((row) => (
            <div
              key={row}
              className="animate-pulse rounded-2xl border border-line bg-surface p-6"
            >
              <div className="h-3.5 w-32 rounded-full bg-surface-2" />
              <div className="mt-3 h-3 w-full rounded-full bg-surface-2" />
              <div className="mt-2 h-3 w-4/5 rounded-full bg-surface-2" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="space-y-1.5">
          <h2 className="text-lg font-semibold tracking-tight text-ink">
            The analysis could not be completed
          </h2>
          <p className="text-sm leading-relaxed text-body">
            Nothing you entered has been lost. You can try again, or revise your
            description.
          </p>
        </div>

        <Alert tone="caution" title="What went wrong">
          {error}
        </Alert>

        <div className="flex flex-wrap gap-3">
          <Button onClick={onRetry}>
            <Icon name="RefreshCw" size={16} className="h-4 w-4" />
            Try again
          </Button>
          <Button variant="outline" onClick={onRevise}>
            <Icon name="Pencil" size={16} className="h-4 w-4" />
            Revise the description
          </Button>
        </div>

        <DescribedCard draft={draft} />
      </div>
    );
  }

  if (!analysis) {
    return null;
  }

  const orderedActions = [...analysis.recommended_actions].sort(
    (a, b) => a.priority - b.priority,
  );

  return (
    <div className="space-y-6">
      {/* (1) Short, empathetic introduction */}
      <div className="space-y-1.5">
        <h2 className="text-lg font-semibold tracking-tight text-ink">
          Your assessment
        </h2>
        <p className="text-sm leading-relaxed text-body">
          Here is what Kelela understood, and some steps you might consider.
          Everything below is optional to read, and nothing is required of you.
          You can stop at any point.
        </p>
      </div>

      {/* Emergency banner only when the physical-safety dimension warrants it.
          A purely digital-abuse scenario never shows this. */}
      {analysis.physical_safety_status === "immediate_danger" ? (
        <Alert tone="critical" title="Your physical safety comes first">
          Something in your description may point to immediate physical danger.
          If you feel you are in danger, try to get somewhere you consider
          safer, and consider contacting a trusted person or local emergency
          services. Do not assume the device you are using is safe or private.
          This screen cannot help in an emergency.
        </Alert>
      ) : null}

      {/* (2) Situation category */}
      <Card>
        <CardContent className="space-y-2 p-6 pt-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-subtle">
            Situation category
          </p>
          <h3 className="text-base font-semibold text-ink">
            {THREAT_CATEGORY_LABELS[analysis.category]}
          </h3>
          {analysis.category === "other_or_uncertain" ? (
            <p className="text-xs leading-relaxed text-subtle">
              Kelela does not force a category when the situation is unclear.
              This is normal and does not reduce the value of the guidance.
            </p>
          ) : null}
        </CardContent>
      </Card>

      {/* (3) & (4) Independent risk dimensions */}
      <div className="grid gap-4 lg:grid-cols-2">
        <DimensionCard
          icon="Smartphone"
          label="Digital abuse severity"
          value={DIGITAL_ABUSE_LABELS[analysis.digital_abuse_severity]}
          description={
            DIGITAL_ABUSE_DESCRIPTIONS[analysis.digital_abuse_severity]
          }
          tone={digitalTone[analysis.digital_abuse_severity]}
        />
        <DimensionCard
          icon="ShieldAlert"
          label="Physical safety status"
          value={PHYSICAL_SAFETY_LABELS[analysis.physical_safety_status]}
          description={
            PHYSICAL_SAFETY_DESCRIPTIONS[analysis.physical_safety_status]
          }
          tone={physicalTone[analysis.physical_safety_status]}
        />
        <DimensionCard
          icon="MessageSquareWarning"
          label="Coercion status"
          value={COERCION_LABELS[analysis.coercion_status]}
          description={COERCION_DESCRIPTIONS[analysis.coercion_status]}
          tone={coercionTone[analysis.coercion_status]}
        />
        <DimensionCard
          icon="Clock"
          label="Recommended response urgency"
          value={RESPONSE_URGENCY_LABELS[analysis.response_urgency]}
          description={
            RESPONSE_URGENCY_DESCRIPTIONS[analysis.response_urgency]
          }
          tone={urgencyTone[analysis.response_urgency]}
        />
      </div>

      {/* (5) Brief explanation */}
      <Card>
        <CardContent className="space-y-3 p-6 pt-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-subtle">
            In short
          </p>
          <p className="text-sm leading-relaxed text-body">
            {analysis.explanation}
          </p>
        </CardContent>
      </Card>

      {/* (6) Relevant warning indicators */}
      <Card>
        <CardContent className="space-y-4 p-6 pt-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-subtle">
            Warning indicators
          </p>
          {analysis.warning_indicators.length > 0 ? (
            <ul className="space-y-3">
              {analysis.warning_indicators.map((indicator) => (
                <li
                  key={indicator.id}
                  className="flex gap-3 rounded-xl border border-line bg-surface-2/50 p-4"
                >
                  <span
                    className={cn(
                      "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full",
                      indicator.severity === "urgent" ||
                        indicator.severity === "high"
                        ? "bg-critical-50 text-critical-500"
                        : indicator.severity === "moderate"
                          ? "bg-caution-50 text-caution-600"
                          : "bg-safe-50 text-safe-600",
                    )}
                  >
                    <Icon
                      name={
                        indicator.severity === "low" ||
                        indicator.severity === "uncertain"
                          ? "Check"
                          : "TriangleAlert"
                      }
                      size={13}
                      className="h-3.5 w-3.5"
                    />
                  </span>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-medium text-ink">
                        {indicator.label}
                      </p>
                      <Badge tone={indicatorTone[indicator.severity]}>
                        {RISK_LEVEL_LABELS[indicator.severity]}
                      </Badge>
                    </div>
                    {indicator.detail ? (
                      <p className="text-sm leading-relaxed text-body">
                        {indicator.detail}
                      </p>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm leading-relaxed text-body">
              No specific warning indicators were identified. That is not a
              guarantee that nothing is wrong — you know your situation best.
            </p>
          )}
        </CardContent>
      </Card>

      {/* (7) Prioritised recommendations */}
      <Card>
        <CardContent className="space-y-4 p-6 pt-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-subtle">
            Suggested actions, in order
          </p>
          {orderedActions.length > 0 ? (
            <ol className="space-y-4">
              {orderedActions.map((action, index) => (
                <li key={action.id} className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-semibold text-brand-800">
                    {index + 1}
                  </span>
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-medium text-ink">
                        {action.title}
                      </p>
                      <Badge tone="brand">
                        {RECOMMENDATION_CATEGORY_LABELS[action.category]}
                      </Badge>
                    </div>
                    {action.detail ? (
                      <p className="text-sm leading-relaxed text-body">
                        {action.detail}
                      </p>
                    ) : null}
                    {action.reason ? (
                      <p className="text-xs leading-relaxed text-subtle">
                        Why this is relevant: {action.reason}
                      </p>
                    ) : null}
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-sm leading-relaxed text-body">
              No specific actions were suggested. The response pathways on the
              next screen still apply.
            </p>
          )}
        </CardContent>
      </Card>

      {/* (8) Human support where appropriate */}
      {analysis.human_support_recommended ? (
        <Alert tone="caution" title="It may help to involve another person">
          Based on what you described, speaking with someone you trust — or a
          trained professional — could make this easier. You decide whether and
          when to do that, and you can do nothing at all for now.
        </Alert>
      ) : null}

      <div className="flex flex-wrap gap-3">
        <Button variant="outline" onClick={onRevise}>
          <Icon name="Pencil" size={16} className="h-4 w-4" />
          Revise the description
        </Button>
      </div>
    </div>
  );
}
