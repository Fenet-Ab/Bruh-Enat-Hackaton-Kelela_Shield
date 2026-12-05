"use client";

import { Alert } from "@/components/ui/alert";
import { Label, Textarea } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { languageOptions, MAX_DESCRIPTION_LENGTH } from "@/data/actionbridge";
import { cn } from "@/lib/utils";
import type { LanguageCode } from "@/types";

export function StepDescription({
  description,
  language,
  onDescriptionChange,
  onLanguageChange,
}: {
  description: string;
  language: LanguageCode;
  onDescriptionChange: (value: string) => void;
  onLanguageChange: (value: LanguageCode) => void;
}) {
  const remaining = MAX_DESCRIPTION_LENGTH - description.length;

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h2 className="text-lg font-semibold tracking-tight text-ink">
          Describe the situation in your own words
        </h2>
        <p className="text-sm leading-relaxed text-body">
          Write as much or as little as you want. You can use Amharic, English,
          or a mixture of both.
        </p>
      </div>

      <Alert tone="caution" title="You do not need to upload or describe any intimate image">
        Kelela never asks for sexual images, intimate images, or content
        involving minors. Guidance about an image-related incident can be
        requested without providing any image at all.
      </Alert>

      <div className="space-y-2">
        <Label htmlFor="incident-description">Your description</Label>
        <Textarea
          id="incident-description"
          value={description}
          rows={8}
          maxLength={MAX_DESCRIPTION_LENGTH}
          onChange={(event) => onDescriptionChange(event.target.value)}
          placeholder="For example: Someone keeps sending me messages from new accounts, and mentioned the area where I work…"
          className="min-h-40"
          aria-describedby="incident-description-help"
        />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p id="incident-description-help" className="text-xs text-subtle">
            Amharic, English, or a mixture all work.
          </p>
          <p
            className={cn(
              "text-xs tabular-nums",
              remaining < 100 ? "text-caution-600" : "text-subtle",
            )}
          >
            {remaining} characters remaining
          </p>
        </div>
      </div>

      <fieldset className="space-y-3">
        <legend className="text-sm font-medium text-ink">
          What language is this written in?
        </legend>
        <div className="flex flex-wrap gap-2">
          {languageOptions.map((option) => {
            const selected = language === option.code;
            return (
              <label
                key={option.code}
                className={cn(
                  "cursor-pointer rounded-xl border px-3.5 py-2.5 text-sm transition-colors",
                  "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-300 has-[:focus-visible]:ring-offset-2",
                  selected
                    ? "border-brand-500 bg-brand-50 text-brand-800"
                    : "border-line bg-surface text-body hover:border-brand-300",
                )}
              >
                <input
                  type="radio"
                  name="language"
                  value={option.code}
                  checked={selected}
                  onChange={() => onLanguageChange(option.code)}
                  className="sr-only"
                />
                <span className="flex items-center gap-2">
                  <Icon
                    name="Languages"
                    size={15}
                    className={cn(
                      "h-[15px] w-[15px]",
                      selected ? "text-brand-700" : "text-subtle",
                    )}
                  />
                  <span className="font-medium">{option.label}</span>
                  {option.nativeLabel !== option.label ? (
                    <span
                      lang={option.code === "am" || option.code === "mixed" ? "am" : undefined}
                      className="font-ethiopic text-xs text-subtle"
                    >
                      {option.nativeLabel}
                    </span>
                  ) : null}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="rounded-xl border border-line bg-surface-2/60 p-4">
        <p className="flex items-center gap-2 text-sm font-medium text-ink">
          <Icon name="EyeOff" size={15} className="h-[15px] w-[15px] text-brand-700" />
          What happens to what you type?
        </p>
        <p className="mt-1.5 text-sm leading-relaxed text-body">
          When you continue, your description is sent to Kelela&rsquo;s backend
          for analysis. When AI analysis is available, relevant text is sent to
          Google Gemini to generate guidance. Kelela does not intentionally save
          your description in its incident database, and it is not used for
          advertising. You can use the analysis without creating an account or
          saving an incident.
        </p>
      </div>
    </div>
  );
}
