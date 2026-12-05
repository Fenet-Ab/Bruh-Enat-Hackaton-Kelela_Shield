"use client";

import { useRouter } from "next/navigation";
import * as React from "react";
import { Icon } from "@/components/ui/icon";
import { clearDemoState } from "@/lib/demo-state";
import { cn } from "@/lib/utils";

/**
 * Quick Exit.
 *
 * Leaves the safety interface immediately for a neutral page and clears any
 * in-browser demonstration values. It deliberately does not claim to erase
 * browser history, screenshots, network records, or anything already sent.
 */
export function QuickExit({ className }: { className?: string }) {
  const router = useRouter();
  const [leaving, setLeaving] = React.useState(false);

  const handleExit = () => {
    setLeaving(true);
    clearDemoState();
    router.push("/quick-exit");
  };

  return (
    <button
      type="button"
      onClick={handleExit}
      disabled={leaving}
      title="Leaves Kelela and opens a neutral page. It does not erase browser history, screenshots, or information already shared."
      className={cn(
        "inline-flex h-10 items-center gap-2 rounded-full border border-line-strong bg-surface px-4 text-sm font-medium text-ink transition-colors hover:border-brand-300 hover:bg-brand-50 disabled:opacity-60",
        className,
      )}
    >
      <Icon name="X" size={16} className="h-4 w-4 text-brand-700" />
      {leaving ? "Leaving…" : "Quick exit"}
    </button>
  );
}
