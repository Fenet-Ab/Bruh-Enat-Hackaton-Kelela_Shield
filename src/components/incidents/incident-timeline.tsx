import { Icon } from "@/components/ui/icon";
import { formatDateTime } from "@/lib/format";
import type { TimelineEntry } from "@/types";

export function IncidentTimeline({ entries }: { entries: TimelineEntry[] }) {
  if (entries.length === 0) {
    return (
      <p className="text-sm text-subtle">
        Nothing has been added to this timeline yet.
      </p>
    );
  }

  return (
    <ol className="relative space-y-5 border-l border-line pl-6">
      {entries.map((entry) => (
        <li key={entry.id} className="relative">
          <span
            aria-hidden="true"
            className="absolute top-1.5 -left-[1.9rem] flex h-3 w-3 items-center justify-center rounded-full border-2 border-canvas bg-brand-400"
          />
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold text-ink">{entry.title}</p>
            <span className="inline-flex items-center gap-1 text-xs text-subtle">
              <Icon name="Clock" size={12} className="h-3 w-3" />
              <time dateTime={entry.timestamp}>
                {formatDateTime(entry.timestamp)}
              </time>
            </span>
          </div>
          <p className="mt-1 text-sm leading-relaxed text-body">
            {entry.detail}
          </p>
        </li>
      ))}
    </ol>
  );
}
