import { Icon } from "@/components/ui/icon";

/**
 * CSS and SVG based hero visual.
 *
 * Deliberately built from layout primitives rather than stock photography or
 * illustration, so the visual stays on-brand and communicates the product
 * concept: an unclear message becomes a calm, ordered pathway.
 */
export function HeroVisual() {
  return (
    <div className="relative">
      <div
        aria-hidden="true"
        className="absolute -inset-6 rounded-[2rem] bg-gradient-to-br from-brand-100 via-lavender-100 to-canvas opacity-70 blur-2xl"
      />

      <div className="relative rounded-[1.75rem] border border-line bg-surface/90 p-3 shadow-lifted backdrop-blur">
        <div className="rounded-[1.35rem] border border-line bg-canvas p-5">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-subtle">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
              Sample description
            </span>
            <span className="text-xs text-subtle">Step 2 of 5</span>
          </div>

          <div className="mt-4 rounded-2xl border border-line bg-surface p-4">
            <p className="text-sm leading-relaxed text-body">
              “Someone keeps creating new accounts to message me. They mentioned
              the area where I work.”
            </p>
            <p className="mt-3 text-xs text-subtle">
              Written in the user&apos;s own words · no files required
            </p>
          </div>

          <div className="my-4 flex items-center gap-3">
            <span aria-hidden="true" className="h-px flex-1 bg-line" />
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-700">
              <Icon name="Sparkles" size={14} className="h-3.5 w-3.5" />
              Demonstration preview
            </span>
            <span aria-hidden="true" className="h-px flex-1 bg-line" />
          </div>

          <div className="space-y-2.5">
            <PathwayRow
              icon="ShieldAlert"
              label="Immediate safety considerations"
              tone="elevated"
            />
            <PathwayRow
              icon="Lock"
              label="Account and privacy protection"
              tone="moderate"
            />
            <PathwayRow
              icon="Archive"
              label="Evidence preservation"
              tone="moderate"
            />
            <PathwayRow
              icon="HeartHandshake"
              label="Professional support options"
              tone="low"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 px-3 pt-3 pb-1">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-safe-50 text-safe-600">
            <Icon name="ShieldCheck" size={16} className="h-4 w-4" />
          </span>
          <p className="text-xs leading-snug text-subtle">
            You decide what to open, record, or share. Nothing happens
            automatically.
          </p>
        </div>
      </div>

      <div className="absolute -bottom-4 -left-4 hidden rounded-2xl border border-line bg-surface px-4 py-3 shadow-card sm:block">
        <p className="text-xs font-semibold text-ink">Kelela ActionBridge</p>
        <p className="mt-0.5 max-w-[13rem] text-xs leading-snug text-subtle">
          Turns a description into ordered, optional next steps.
        </p>
      </div>
    </div>
  );
}

function PathwayRow({
  icon,
  label,
  tone,
}: {
  icon: string;
  label: string;
  tone: "low" | "moderate" | "elevated";
}) {
  const toneClasses = {
    low: "bg-safe-50 text-safe-600",
    moderate: "bg-caution-50 text-caution-600",
    elevated: "bg-critical-50 text-critical-500",
  } as const;

  return (
    <div className="flex items-center gap-3 rounded-xl border border-line bg-surface px-3 py-2.5">
      <span
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${toneClasses[tone]}`}
      >
        <Icon name={icon} size={16} className="h-4 w-4" />
      </span>
      <span className="text-sm font-medium text-ink">{label}</span>
      <span
        aria-hidden="true"
        className="ml-auto h-1.5 w-1.5 rounded-full bg-line-strong"
      />
    </div>
  );
}
