"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { KelelaLogo } from "@/components/brand/kelela-logo";
import { Icon } from "@/components/ui/icon";
import { NAV_ITEMS } from "@/lib/constants";
import { cn } from "@/lib/utils";

function isActive(pathname: string, href: string) {
  if (href === "/dashboard") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function NavLinks({
  onNavigate,
  variant = "sidebar",
}: {
  onNavigate?: () => void;
  variant?: "sidebar" | "drawer";
}) {
  const pathname = usePathname();

  return (
    <ul className="flex flex-col gap-1">
      {NAV_ITEMS.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group flex items-start gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
                active
                  ? "bg-white/12 text-white"
                  : variant === "sidebar"
                    ? "text-brand-100/85 hover:bg-white/8 hover:text-white"
                    : "text-body hover:bg-brand-50 hover:text-ink",
              )}
            >
              <Icon
                name={item.icon}
                size={18}
                className={cn(
                  "mt-0.5 h-[18px] w-[18px] shrink-0",
                  active
                    ? "text-lavender-200"
                    : variant === "sidebar"
                      ? "text-brand-200"
                      : "text-brand-600",
                )}
              />
              <span className="min-w-0">
                <span className="block font-medium leading-tight">
                  {item.label}
                </span>
                <span
                  className={cn(
                    "mt-0.5 block text-xs leading-snug",
                    active
                      ? "text-brand-100/80"
                      : variant === "sidebar"
                        ? "text-brand-200/70"
                        : "text-subtle",
                  )}
                >
                  {item.description}
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function AppSidebar() {
  return (
    <aside className="hidden w-68 shrink-0 flex-col bg-brand-950 lg:flex">
      <div className="flex h-16 items-center px-5">
        <Link href="/" aria-label="Kelela home">
          <KelelaLogo tone="light" />
        </Link>
      </div>

      <nav
        aria-label="Primary"
        className="scrollbar-slim flex-1 overflow-y-auto px-3 py-4"
      >
        <p className="px-3 pb-2 text-[0.7rem] font-semibold uppercase tracking-wider text-brand-300/80">
          Your safety space
        </p>
        <NavLinks />
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="rounded-xl border border-white/10 bg-white/5 p-3">
          <p className="flex items-center gap-2 text-xs font-semibold text-lavender-200">
            <Icon name="Shield" size={14} className="h-3.5 w-3.5" />
            Privacy reminder
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-brand-100/80">
            Kelela never contacts anyone on your behalf. Nothing on this screen
            is shared without your decision.
          </p>
        </div>
      </div>
    </aside>
  );
}
