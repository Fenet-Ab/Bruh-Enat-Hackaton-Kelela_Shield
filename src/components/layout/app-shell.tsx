"use client";

import * as React from "react";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { AppTopbar } from "@/components/layout/app-topbar";
import { MobileNav } from "@/components/layout/mobile-nav";
import { NOT_EMERGENCY_DISCLAIMER } from "@/lib/constants";

/**
 * Shared shell for the authenticated-style pages.
 * The workspace behind it is a demonstration workspace, not a real session.
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false);

  return (
    <div className="flex min-h-screen bg-canvas">
      <AppSidebar />
      <MobileNav
        open={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <AppTopbar onOpenMobileNav={() => setMobileNavOpen(true)} />

        <main className="flex-1 px-4 py-6 sm:px-6 sm:py-8">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>

        <footer className="border-t border-line px-4 py-5 sm:px-6">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 text-xs text-subtle sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-2xl leading-relaxed">
              {NOT_EMERGENCY_DISCLAIMER}
            </p>
            <p>Kelela · Demonstration workspace</p>
          </div>
        </footer>
      </div>
    </div>
  );
}
