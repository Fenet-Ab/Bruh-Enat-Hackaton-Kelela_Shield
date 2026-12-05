"use client";

import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { safetyQuestions } from "@/data/actionbridge";
import { cn } from "@/lib/utils";
import type { SafetyAnswer } from "@/types";

const answerChoices: { value: SafetyAnswer; label: string }[] = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
  { value: "skipped", label: "Prefer not to say" },
];

export function StepQuestions({
  answers,
  onAnswer,
  onSkipAll,
}: {
  answers: Record<string, SafetyAnswer>;
  onAnswer: (id: string, answer: SafetyAnswer) => void;
  onSkipAll: () => void;
}) {
  const answeredCount = safetyQuestions.filter((q) => answers[q.id]).length;

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h2 className="text-lg font-semibold tracking-tight text-ink">
          A few optional safety questions
        </h2>
        <p className="text-sm leading-relaxed text-body">
          These help Kelela suggest the most relevant pathway. Answer only what
          you want to. Skipping everything is completely fine, and you will
          still receive a response plan.
        </p>
      </div>

      <p
        className="flex items-center gap-2 rounded-xl border border-line bg-surface-2/60 px-4 py-3 text-sm text-body"
        role="status"
        aria-live="polite"
      >
        <Icon name="Info" size={15} className="h-[15px] w-[15px] text-brand-700" />
        {answeredCount} of {safetyQuestions.length} answered so far.
      </p>

      <ul className="space-y-4">
        {safetyQuestions.map((question, index) => (
          <li
            key={question.id}
            className="rounded-2xl border border-line bg-surface p-5 shadow-soft"
          >
            <fieldset>
              <legend className="w-full">
                <span className="block text-sm font-semibold text-ink">
                  {index + 1}. {question.prompt}
                </span>
                <span className="mt-1 block text-xs leading-relaxed text-body">
                  {question.context}
                </span>
              </legend>

              <div className="mt-4 flex flex-wrap gap-2">
                {answerChoices.map((choice) => {
                  const selected = answers[question.id] === choice.value;
                  return (
                    <label
                      key={choice.value}
                      className={cn(
                        "cursor-pointer rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                        "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-300 has-[:focus-visible]:ring-offset-2",
                        selected
                          ? "border-brand-600 bg-brand-800 text-white"
                          : "border-line-strong bg-surface text-body hover:border-brand-300 hover:text-ink",
                      )}
                    >
                      <input
                        type="radio"
                        name={`question-${question.id}`}
                        value={choice.value}
                        checked={selected}
                        onChange={() => onAnswer(question.id, choice.value)}
                        className="sr-only"
                      />
                      {choice.label}
                    </label>
                  );
                })}
              </div>
            </fieldset>
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-line-strong bg-surface-2/50 px-5 py-4">
        <p className="text-sm leading-relaxed text-body">
          You can skip the rest. Kelela will not treat an unanswered question as
          a &ldquo;no&rdquo;.
        </p>
        <Button variant="outline" size="sm" onClick={onSkipAll}>
          <Icon name="ChevronRight" size={14} className="h-3.5 w-3.5" />
          Skip remaining questions
        </Button>
      </div>
    </div>
  );
}
