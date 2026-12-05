"use client";

import * as React from "react";
import Link from "next/link";
import { KelelaLogo } from "@/components/brand/kelela-logo";
import { NavLinks } from "@/components/layout/app-sidebar";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

/**
 * Mobile navigation drawer.
 * Closes on link selection, Escape, and backdrop selection.
 */
export function MobileNav({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  React.useEffect(() => {
    if (!open) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  return (
    <div
      className={cn(
        "fixed inset-0 z-50 lg:hidden",
        open ? "pointer-events-auto" : "pointer-events-none",
      )}
      aria-hidden={!open}
    >
      <div
        className={cn(
          "absolute inset-0 bg-brand-950/50 transition-opacity duration-200",
          open ? "opacity-100" : "opacity-0",
        )}
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Main navigation"
        className={cn(
          "absolute inset-y-0 left-0 flex w-[min(20rem,85vw)] flex-col bg-brand-950 shadow-lifted transition-transform duration-200 ease-out",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-16 items-center justify-between px-5">
          <Link href="/" onClick={onClose} aria-label="Kelela home">
            <KelelaLogo tone="light" />
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="rounded-full p-2 text-brand-100 transition-colors hover:bg-white/10 hover:text-white"
          >
            <Icon name="X" size={18} className="h-[18px] w-[18px]" />
          </button>
        </div>

        <nav
          aria-label="Primary"
          className="scrollbar-slim flex-1 overflow-y-auto px-3 py-4"
        >
          <NavLinks onNavigate={onClose} />
        </nav>

        <div className="border-t border-white/10 p-4 text-xs leading-relaxed text-brand-100/80">
          Kelela never contacts anyone on your behalf. You stay in control of
          every decision.
        </div>
      </div>
    </div>
  );
}
