import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";
import { formatDate, formatFileSize } from "@/lib/format";
import { SampleTag } from "@/components/ui/alert";
import type { EvidenceItem, EvidenceType } from "@/types";

const typeMeta: Record<EvidenceType, { label: string; icon: string }> = {
  screenshot: { label: "Screenshot", icon: "Image" },
  "message-export": { label: "Message export", icon: "MessagesSquare" },
  audio: { label: "Audio", icon: "Mic" },
  document: { label: "Document", icon: "FileText" },
  link: { label: "Link", icon: "Link2" },
  note: { label: "Note", icon: "StickyNote" },
  other: { label: "Other", icon: "Archive" },
};

export function evidenceTypeLabel(type: EvidenceType) {
  return typeMeta[type].label;
}

export function EvidenceList({
  items,
  selectedId,
  onSelect,
}: {
  items: EvidenceItem[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  return (
    <ul className="divide-y divide-line">
      {items.map((item) => {
        const selected = item.id === selectedId;
        const meta = typeMeta[item.type];

        return (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => onSelect(item.id)}
              aria-pressed={selected}
              className={cn(
                "flex w-full items-start gap-3.5 p-4 text-left transition-colors",
                selected ? "bg-brand-50" : "hover:bg-surface-2/70",
              )}
            >
              <span
                className={cn(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                  selected
                    ? "bg-brand-800 text-white"
                    : "bg-surface-2 text-brand-700",
                )}
              >
                <Icon name={meta.icon} size={18} className="h-[18px] w-[18px]" />
              </span>

              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-ink">
                  {item.name}
                </span>
                <span className="mt-1 block text-xs text-subtle">
                  {meta.label} · {formatFileSize(item.sizeBytes)} · added{" "}
                  {formatDate(item.addedAt)}
                </span>
                {item.isSample ? (
                  <SampleTag className="mt-2" />
                ) : (
                  <span className="mt-2 inline-flex items-center gap-1 rounded-full border border-dashed border-line-strong bg-surface-2 px-2.5 py-0.5 text-xs font-medium text-subtle">
                    Added this session
                  </span>
                )}
              </span>

              <Icon
                name="ChevronRight"
                size={16}
                className={cn(
                  "mt-2 h-4 w-4 shrink-0",
                  selected ? "text-brand-700" : "text-subtle",
                )}
              />
            </button>
          </li>
        );
      })}
    </ul>
  );
}
