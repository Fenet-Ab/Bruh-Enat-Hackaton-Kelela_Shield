"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { Icon } from "@/components/ui/icon";
import { StepIndicator } from "@/components/ui/step-indicator";
import { StepSituation } from "@/components/actionbridge/step-situation";
import { StepDescription } from "@/components/actionbridge/step-description";
import { StepQuestions } from "@/components/actionbridge/step-questions";
import { StepAssessment } from "@/components/actionbridge/step-assessment";
import { StepPathway } from "@/components/actionbridge/step-pathway";
import { ApiError, actionbridgeApi } from "@/lib/api";
import type { ActionBridgeAnalyzeInput } from "@/lib/api";
import type {
  ActionBridgeAnalysis,
  ActionBridgeContextInput,
  ActionBridgeDraft,
  LanguageCode,
  SafetyAnswer,
  SituationId,
} from "@/types";

const STEPS = [
  { id: "situation", label: "Choose the situation" },
  { id: "description", label: "Describe the situation" },
  { id: "questions", label: "Safety questions" },
  { id: "assessment", label: "Assessment" },
  { id: "pathway", label: "Response pathway" },
];

const ASSESSMENT_STEP_INDEX = 3;
const MIN_DESCRIPTION_LENGTH = 12;
/** Client-side guard, kept above the backend's own analysis timeout. */
const ANALYSIS_TIMEOUT_MS = 45_000;

const initialDraft: ActionBridgeDraft = {
  situationId: null,
  description: "",
  language: "en",
  answers: {},
};

/** Translate the draft into the backend request, omitting unknown context. */
function toAnalyzeInput(draft: ActionBridgeDraft): ActionBridgeAnalyzeInput {
  const context: ActionBridgeContextInput = {};
  if (draft.situationId) context.situation = draft.situationId;
  if (draft.answers["unsafe-now"] === "yes") context.immediate_danger = true;
  if (draft.answers["physical-threat"] === "yes")
    context.threatened_physical_harm = true;
  if (draft.answers["demand"] === "yes") context.demands_made = true;
  if (draft.answers["content-shared"] === "yes")
    context.content_already_shared = true;

  const hasContext = Object.keys(context).length > 0;
  return {
    description: draft.description.trim(),
    language: draft.language,
    context: hasContext ? context : undefined,
  };
}

/** Turn an unknown failure into calm, non-technical wording. */
function describeError(cause: unknown): string {
  if (cause instanceof ApiError) {
    if (cause.status === 429) {
      return "Kelela is receiving a lot of requests right now. Please wait a moment and try again.";
    }
    if (cause.status === 422) {
      return "Kelela could not analyse that description. Try shortening it, or describing the situation in a different way.";
    }
    return "Kelela could not complete the analysis just now. You can try again.";
  }
  return "Kelela could not reach the analysis service. Check your connection and try again.";
}

export function ActionBridgeFlow() {
  const [stepIndex, setStepIndex] = React.useState(0);
  const [draft, setDraft] = React.useState<ActionBridgeDraft>(initialDraft);
  const [analysis, setAnalysis] = React.useState<ActionBridgeAnalysis | null>(
    null,
  );
  const [isAssessing, setIsAssessing] = React.useState(false);
  const [assessmentError, setAssessmentError] = React.useState<string | null>(
    null,
  );
  const [attempt, setAttempt] = React.useState(0);
  const [confirmRestart, setConfirmRestart] = React.useState(false);
  const topRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [stepIndex]);

  // Real analysis: the description is sent once to the backend, which returns
  // an assessment. The request is cancelled on unmount, on "start again", or
  // after a timeout, so nothing is left pending and no duplicate submission is
  // possible.
  React.useEffect(() => {
    if (stepIndex !== ASSESSMENT_STEP_INDEX) return;

    const controller = new AbortController();
    let active = true;
    let timedOut = false;

    const timeout = window.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, ANALYSIS_TIMEOUT_MS);

    setIsAssessing(true);
    setAssessmentError(null);
    setAnalysis(null);

    actionbridgeApi
      .analyze(toAnalyzeInput(draft), { signal: controller.signal })
      .then((result) => {
        if (!active) return;
        setAnalysis(result);
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setAssessmentError(
          timedOut
            ? "Kelela's analysis took longer than expected. You can try again."
            : describeError(cause),
        );
      })
      .finally(() => {
        window.clearTimeout(timeout);
        if (active) setIsAssessing(false);
      });

    return () => {
      active = false;
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [stepIndex, attempt, draft]);

  const setSituation = (situationId: SituationId) =>
    setDraft((current) => ({ ...current, situationId }));

  const setDescription = (description: string) =>
    setDraft((current) => ({ ...current, description }));

  const setLanguage = (language: LanguageCode) =>
    setDraft((current) => ({ ...current, language }));

  const setAnswer = (id: string, answer: SafetyAnswer) =>
    setDraft((current) => ({
      ...current,
      answers: { ...current.answers, [id]: answer },
    }));

  const skipAllQuestions = () =>
    setDraft((current) => {
      const answers = { ...current.answers };
      [
        "demand",
        "physical-threat",
        "content-shared",
        "unsafe-now",
      ].forEach((id) => {
        if (!answers[id]) answers[id] = "skipped";
      });
      return { ...current, answers };
    });

  const retryAnalysis = () => setAttempt((count) => count + 1);

  const restart = () => {
    setDraft(initialDraft);
    setAnalysis(null);
    setAssessmentError(null);
    setIsAssessing(false);
    setAttempt(0);
    setStepIndex(0);
    setConfirmRestart(false);
  };

  const canContinue = (() => {
    switch (stepIndex) {
      case 0:
        return draft.situationId !== null;
      case 1:
        return draft.description.trim().length >= MIN_DESCRIPTION_LENGTH;
      case 2:
        return true;
      case 3:
        // Blocked only while the request is in flight; an error still allows
        // moving on to the general response pathway.
        return !isAssessing;
      default:
        return false;
    }
  })();

  const goNext = () => {
    if (!canContinue) return;
    setStepIndex((index) => Math.min(index + 1, STEPS.length - 1));
  };

  const goBack = () => setStepIndex((index) => Math.max(index - 1, 0));

  const isLastStep = stepIndex === STEPS.length - 1;

  const continueLabel =
    stepIndex === ASSESSMENT_STEP_INDEX
      ? "View response pathway"
      : "Continue";

  return (
    <div className="space-y-6">
      <div ref={topRef} className="scroll-mt-24" />

      <StepIndicator
        steps={STEPS}
        currentIndex={stepIndex}
        onStepClick={(index) => setStepIndex(index)}
      />

      <div className="rounded-2xl border border-line bg-surface p-6 shadow-soft sm:p-8">
        {stepIndex === 0 ? (
          <StepSituation value={draft.situationId} onChange={setSituation} />
        ) : null}

        {stepIndex === 1 ? (
          <StepDescription
            description={draft.description}
            language={draft.language}
            onDescriptionChange={setDescription}
            onLanguageChange={setLanguage}
          />
        ) : null}

        {stepIndex === 2 ? (
          <StepQuestions
            answers={draft.answers}
            onAnswer={setAnswer}
            onSkipAll={skipAllQuestions}
          />
        ) : null}

        {stepIndex === ASSESSMENT_STEP_INDEX ? (
          <StepAssessment
            draft={draft}
            analysis={analysis}
            loading={isAssessing}
            error={assessmentError}
            onRetry={retryAnalysis}
            onRevise={() => setStepIndex(1)}
          />
        ) : null}

        {isLastStep ? (
          <StepPathway
            analysis={analysis}
            onStartAgain={() => setConfirmRestart(true)}
          />
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface-2/50 px-5 py-4">
        <div className="flex flex-wrap gap-2">
          {stepIndex > 0 ? (
            <Button variant="outline" onClick={goBack}>
              <Icon name="ArrowLeft" size={16} className="h-4 w-4" />
              Back
            </Button>
          ) : null}
          {stepIndex > 0 ? (
            <Button variant="ghost" onClick={() => setConfirmRestart(true)}>
              <Icon name="RotateCcw" size={16} className="h-4 w-4" />
              Start again
            </Button>
          ) : null}
        </div>

        <div className="flex items-center gap-4">
          <p className="text-xs text-subtle" aria-live="polite">
            Step {stepIndex + 1} of {STEPS.length}
          </p>
          {!isLastStep ? (
            <Button onClick={goNext} disabled={!canContinue}>
              {continueLabel}
              <Icon name="ArrowRight" size={16} className="h-4 w-4" />
            </Button>
          ) : null}
        </div>
      </div>

      {stepIndex === 1 && draft.description.trim().length < MIN_DESCRIPTION_LENGTH ? (
        <p className="text-xs text-subtle">
          Add at least a short sentence so Kelela has something to work with.
        </p>
      ) : null}

      <ConfirmDialog
        open={confirmRestart}
        onClose={() => setConfirmRestart(false)}
        onConfirm={restart}
        title="Start again?"
        description="This clears everything you have entered in this walkthrough. It cannot be undone."
        confirmLabel="Yes, start again"
        cancelLabel="Keep going"
      >
        <p className="text-sm leading-relaxed text-body">
          Nothing has been saved to your account, so this only affects what is
          currently on screen.
        </p>
      </ConfirmDialog>
    </div>
  );
}
