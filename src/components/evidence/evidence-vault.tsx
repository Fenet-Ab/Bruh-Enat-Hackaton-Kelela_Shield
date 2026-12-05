"use client";

import * as React from "react";
import { Archive } from "lucide-react";
import { EvidenceDetails } from "@/components/evidence/evidence-details";
import { EvidenceList } from "@/components/evidence/evidence-list";
import { EvidenceUploadPanel } from "@/components/evidence/evidence-upload-panel";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { sampleEvidence } from "@/data/evidence";
import type { EvidenceItem } from "@/types";

export function EvidenceVault() {
  const [items, setItems] = React.useState<EvidenceItem[]>(sampleEvidence);
  const [selectedId, setSelectedId] = React.useState<string | null>(
    sampleEvidence[0]?.id ?? null,
  );

  const selected = items.find((item) => item.id === selectedId) ?? null;

  const handleAdd = (item: EvidenceItem) => {
    setItems((current) => [item, ...current]);
    setSelectedId(item.id);
  };

  const handleRemove = (id: string) => {
    setItems((current) => {
      const next = current.filter((item) => item.id !== id);
      if (id === selectedId) {
        setSelectedId(next[0]?.id ?? null);
      }
      return next;
    });
  };

  return (
    <div className="space-y-6">
      <EvidenceUploadPanel onAdd={handleAdd} />

      {items.length === 0 ? (
        <EmptyState
          icon={Archive}
          title="The vault is empty"
          description="This is where you would organise screenshots, message exports, documents, or written notes if you decide you want them. Keeping records is optional, and nothing is created automatically."
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <Card className="overflow-hidden p-0">
            <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
              <div>
                <h2 className="text-base font-semibold text-ink">
                  Listed items
                </h2>
                <p className="mt-0.5 text-xs text-subtle">
                  {items.length} item{items.length === 1 ? "" : "s"} in this
                  session
                </p>
              </div>
            </div>
            <EvidenceList
              items={items}
              selectedId={selectedId}
              onSelect={setSelectedId}
            />
          </Card>

          <Card className="p-6">
            {selected ? (
              <EvidenceDetails item={selected} onRemove={handleRemove} />
            ) : (
              <p className="text-sm text-subtle">
                Select an item from the list to see its details.
              </p>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
