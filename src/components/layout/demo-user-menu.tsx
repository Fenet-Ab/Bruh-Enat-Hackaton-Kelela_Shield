"use client";

import * as React from "react";
import Link from "next/link";
import { demoUser } from "@/data/demo-user";
import { Icon } from "@/components/ui/icon";
import { DEMO_DATA_NOTICE } from "@/lib/constants";
import { cn } from "@/lib/utils";

function useDismissable(open: boolean, close: () => void) {
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        close();
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") close();
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, close]);

  return ref;
}

export function DemoUserMenu() {
  const [open, setOpen] = React.useState(false);
  const ref = useDismissable(open, () => setOpen(false));

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-2 rounded-full border border-line bg-surface py-1 pr-3 pl-1 text-left transition-colors hover:bg-surface-2"
      >
        <span
          aria-hidden="true"
          className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-800 text-xs font-semibold text-white"
        >
          {demoUser.initials}
        </span>
        <span className="hidden min-w-0 sm:block">
          <span className="block text-xs font-semibold leading-tight text-ink">
            {demoUser.workspaceLabel}
          </span>
          <span className="block text-[0.7rem] leading-tight text-subtle">
            {demoUser.name}
          </span>
        </span>
        <Icon
          name="ChevronDown"
          size={16}
          className={cn(
            "h-4 w-4 text-subtle transition-transform",
            open && "rotate-180",
          )}
        />
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute right-0 z-40 mt-2 w-72 rounded-2xl border border-line bg-surface p-2 shadow-lifted"
        >
          <div className="rounded-xl bg-surface-2 px-3 py-2.5">
            <p className="text-xs font-semibold text-ink">
              {demoUser.workspaceLabel}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-subtle">
              This is a demonstration workspace. There is no real account,
              login, or secure session behind it.
            </p>
          </div>

          <div className="mt-1 flex flex-col">
            <Link
              href="/settings"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-body transition-colors hover:bg-brand-50 hover:text-ink"
            >
              <Icon name="Settings" size={16} className="h-4 w-4 text-brand-600" />
              Preferences and privacy
            </Link>
            <Link
              href="/"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-body transition-colors hover:bg-brand-50 hover:text-ink"
            >
              <Icon
                name="ArrowLeft"
                size={16}
                className="h-4 w-4 text-brand-600"
              />
              Back to the product overview
            </Link>
          </div>

          <p className="mt-1 border-t border-line px-3 pt-2.5 text-[0.7rem] leading-relaxed text-subtle">
            {DEMO_DATA_NOTICE}
          </p>
        </div>
      ) : null}
    </div>
  );
}
