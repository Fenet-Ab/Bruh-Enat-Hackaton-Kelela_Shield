import { Badge, type BadgeTone } from "@/components/ui/badge";
import {
  INCIDENT_STATUS_LABELS,
  PRIORITY_LABELS,
} from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { IncidentStatus, PriorityLevel } from "@/types";

const statusTone: Record<IncidentStatus, BadgeTone> = {
  new: "brand",
  open: "caution",
  "in-progress": "lavender",
  monitoring: "neutral",
  resolved: "safe",
  archived: "neutral",
};

export function StatusBadge({
  status,
  className,
}: {
  status: IncidentStatus;
  className?: string;
}) {
  return (
    <Badge tone={statusTone[status]} className={className}>
      {INCIDENT_STATUS_LABELS[status]}
    </Badge>
  );
}

const priorityTone: Record<PriorityLevel, BadgeTone> = {
  low: "safe",
  moderate: "caution",
  elevated: "critical",
};

export function PriorityBadge({
  priority,
  className,
}: {
  priority: PriorityLevel;
  className?: string;
}) {
  return (
    <Badge tone={priorityTone[priority]} className={cn(className)}>
      {PRIORITY_LABELS[priority]}
    </Badge>
  );
}
