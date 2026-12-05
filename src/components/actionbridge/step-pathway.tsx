"use client";

import * as React from "react";
import Link from "next/link";
import { CreateCaseFromAssessmentDialog } from "@/components/actionbridge/create-case-dialog";
import { SaveProtectedRecord } from "@/components/actionbridge/save-protected-record";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClasses } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { PATHWAY_ICONS } from "@/lib/constants";
import type { ActionBridgeAnalysis, PathwayId, ResponsePathway } from "@/types";

/**
 * The real action each pathway performs. Every card leads somewhere that
 * already exists in Kelela; none of them pretend to do something the platform
 * cannot do (such as changing account settings or deleting content elsewhere).
 */
const pathwayActions: Record<
  PathwayId,
  { href: string; label: string; icon: string }
> = {
  protect_accounts: {
    href: "/safety-center",
    label: "Open the Safety Centre",
    icon: "ShieldCheck",
  },
  organize_incident: {
    href: "/incidents",
    label: "Save this assessment as a case",
    icon: "FolderLock",
  },
  find_support: {
    href: "/support",
    label: "Browse support options",
    icon: "HeartHandshake",
  },
  report_content: {
    href: "/safety-center",
    label: "Review platform reporting steps",
    icon: "Flag",
  },
  not_ready: {
    href: "/dashboard",
    label: "Return to the dashboard for now",
    icon: "LayoutDashboard",
  },
};

function PathwayCard({
  pathway,
  index,
  onOrganize,
}: {
  pathway: ResponsePathway;
  index: number;
  onOrganize?: () => void;
}) {
  const action = pathwayActions[pathway.id];
  const icon = PATHWAY_ICONS[pathway.id] ?? action.icon;
  const useCustom = pathway.id === "organize_incident" && onOrganize !== undefined;

  return (
    <Card className={pathway.available ? undefined : "bg-surface-2/40"}>
      <CardContent className="space-y-4 p-6 pt-6">
        <div className="flex items-start gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-800 text-white">
            <Icon name={icon} size={20} className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold text-ink">
                {index + 1}. {pathway.title}
              </h3>
              {pathway.available ? null : (
                <Badge tone="neutral">Not the most relevant here</Badge>
              )}
            </div>
            <p className="mt-1 text-sm leading-relaxed text-body">
              {pathway.description}
            </p>
          </div>
        </div>

        <p className="rounded-xl border border-line bg-surface-2/60 p-3.5 text-sm leading-relaxed text-body">
          <span className="font-medium text-ink">Why it may help: </span>
          {pathway.why_it_may_help}
        </p>

        {pathway.next_steps.length > 0 ? (
          <ul className="space-y-2.5">
            {pathway.next_steps.map((step) => (
              <li
                key={step}
                className="flex gap-3 text-sm leading-relaxed text-body"
              >
                <span
                  aria-hidden="true"
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-400"
                />
                {step}
              </li>
            ))}
          </ul>
        ) : null}

        <div>
          {useCustom ? (
            <Button variant="outline" onClick={onOrganize}>
              <Icon name={action.icon} size={16} className="h-4 w-4" />
              {action.label}
            </Button>
          ) : (
            <Link href={action.href} className={buttonClasses("outline", "md")}>
              <Icon name={action.icon} size={16} className="h-4 w-4" />
              {action.label}
            </Link>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export function StepPathway({
  analysis,
  onStartAgain,
}: {
  analysis: ActionBridgeAnalysis | null;
  onStartAgain: () => void;
}) {
  const [caseDialogOpen, setCaseDialogOpen] = React.useState(false);

  // Available pathways first, keeping the backend's relative order otherwise.
  const pathways = analysis
    ? [...analysis.response_pathways].sort(
        (a, b) => Number(b.available) - Number(a.available),
      )
    : [];

  return (
    <div className="space-y-6">
      {/* (9) Response pathways */}
      <div className="space-y-1.5">
        <h2 className="text-lg font-semibold tracking-tight text-ink">
          What would you like help with next?
        </h2>
        <p className="text-sm leading-relaxed text-body">
          These are options, not instructions. Pick the one that feels most
          useful, look at several, or choose none. You can come back to this at
          any time.
        </p>
      </div>

      {analysis ? (
        <ol className="space-y-4">
          {pathways.map((pathway, index) => (
            <li key={pathway.id}>
              <PathwayCard
                pathway={pathway}
                index={index}
                onOrganize={
                  pathway.id === "organize_incident"
                    ? () => setCaseDialogOpen(true)
                    : undefined
                }
              />
            </li>
          ))}
        </ol>
      ) : (
        <Alert tone="note" title="The assessment could not be completed">
          Because the assessment did not finish, Kelela cannot suggest
          situation-specific pathways. You can still review the areas below, or
          start again with a different description.
        </Alert>
      )}

      {!analysis ? (
        <div className="flex flex-wrap gap-3">
          <Link
            href="/safety-center"
            className={buttonClasses("outline", "md")}
          >
            <Icon name="ShieldCheck" size={16} className="h-4 w-4" />
            Open the Safety Centre
          </Link>
          <Link href="/incidents" className={buttonClasses("outline", "md")}>
            <Icon name="FolderLock" size={16} className="h-4 w-4" />
            Open the incident workspace
          </Link>
          <Link href="/support" className={buttonClasses("outline", "md")}>
            <Icon name="HeartHandshake" size={16} className="h-4 w-4" />
            Browse support options
          </Link>
        </div>
      ) : null}

      {/* (10) Privacy and limitations notice */}
      <Card className="border-brand-100 bg-brand-50/50">
        <CardContent className="space-y-4 p-6 pt-6">
          <h3 className="flex items-center gap-2 text-base font-semibold text-ink">
            <Icon name="EyeOff" size={16} className="h-4 w-4 text-brand-700" />
            Your privacy and the limits of this guidance
          </h3>

          <p className="text-sm leading-relaxed text-body">
            Your description is sent to Kelela&rsquo;s backend for analysis.
            When AI analysis is available, relevant text is sent to Google
            Gemini to generate guidance. Kelela does not intentionally save your
            description in its incident database. You can use the analysis
            without creating an account or saving an incident.
          </p>

          {analysis?.analysis_mode === "rule_only" ? (
            <p className="text-sm leading-relaxed text-body">
              The AI analysis service was unavailable for this request, so this
              guidance comes from Kelela&rsquo;s built-in safety rules alone.
              Treat it as a starting point, not a complete assessment.
            </p>
          ) : null}

          <p className="text-sm leading-relaxed text-body">
            Kelela cannot change your account settings, delete content from
            groups, channels, or other platforms, guarantee that anything is
            removed, or contact anyone on your behalf. Nothing has been saved,
            and no one has been contacted.
          </p>

          <p className="text-sm leading-relaxed text-body">
            {analysis
              ? analysis.disclaimer
              : "Kelela is not an emergency response service. If you or someone else is in immediate danger, contact local emergency services or a trusted person nearby."}
          </p>

          <div className="flex flex-wrap gap-3 border-t border-brand-100 pt-4">
            <Button variant="ghost" onClick={onStartAgain}>
              <Icon name="RotateCcw" size={16} className="h-4 w-4" />
              Start again from the beginning
            </Button>
          </div>

          {analysis ? (
            <div className="border-t border-brand-100 pt-4">
              <SaveProtectedRecord analysis={analysis} />
            </div>
          ) : null}
        </CardContent>
      </Card>

      <CreateCaseFromAssessmentDialog
        open={caseDialogOpen}
        analysis={analysis}
        onClose={() => setCaseDialogOpen(false)}
      />
    </div>
  );
}
