"use client";

import Link from "next/link";
import { KelelaLogo } from "@/components/brand/kelela-logo";
import { DemoUserMenu } from "@/components/layout/demo-user-menu";
import { QuickExit } from "@/components/layout/quick-exit";
import { Icon } from "@/components/ui/icon";

export function AppTopbar({ onOpenMobileNav }: { onOpenMobileNav: () => void }) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas/85 backdrop-blur">
      <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileNav}
            aria-label="Open navigation"
            className="rounded-full border border-line bg-surface p-2 text-ink transition-colors hover:bg-surface-2 lg:hidden"
          >
            <Icon name="Menu" size={18} className="h-[18px] w-[18px]" />
          </button>
          <Link href="/" className="lg:hidden" aria-label="Kelela home">
            <KelelaLogo />
          </Link>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <QuickExit />
          <DemoUserMenu />
        </div>
      </div>
    </header>
  );
}
