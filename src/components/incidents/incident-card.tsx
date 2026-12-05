import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { PriorityBadge, StatusBadge } from "@/components/ui/status-badge";
import { INCIDENT_CATEGORY_LABELS } from "@/lib/constants";
import { formatRelative } from "@/lib/format";
import type { Incident } from "@/types";

export function IncidentCard({ incident }: { incident: Incident }) {
  return (
    <Link
      href={`/incidents/${incident.id}`}
      className="group flex h-full flex-col rounded-2xl border border-line bg-surface p-5 shadow-soft transition-colors hover:border-brand-300"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={incident.status} />
          <PriorityBadge priority={incident.priority} />
        </div>
        <span className="shrink-0 text-xs font-medium text-subtle">
          {formatRelative(incident.updatedAt)}
        </span>
      </div>

      <h3 className="mt-3.5 text-base font-semibold leading-snug text-ink group-hover:text-brand-800">
        {incident.title}
      </h3>

      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-body">
        {incident.summary}
      </p>

      <dl className="mt-4 space-y-1.5 text-xs text-subtle">
        <div className="flex items-center gap-2">
          <Icon name="Filter" size={13} className="h-3.5 w-3.5" />
          <dt className="sr-only">Category</dt>
          <dd>{INCIDENT_CATEGORY_LABELS[incident.category]}</dd>
        </div>
        {incident.platform ? (
          <div className="flex items-center gap-2">
            <Icon name="Globe" size={13} className="h-3.5 w-3.5" />
            <dt className="sr-only">Platform</dt>
            <dd>{incident.platform}</dd>
          </div>
        ) : null}
      </dl>

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-4 text-xs">
        <span className="font-mono text-subtle">{incident.reference}</span>
        <span className="inline-flex items-center gap-1.5 font-medium text-brand-700 transition-all group-hover:gap-2.5">
          Open record
          <Icon name="ArrowRight" size={14} className="h-3.5 w-3.5" />
        </span>
      </div>
    </Link>
  );
}
