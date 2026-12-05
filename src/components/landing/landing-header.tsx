import Link from "next/link";
import { KelelaLogo } from "@/components/brand/kelela-logo";
import { Icon } from "@/components/ui/icon";
import { buttonClasses } from "@/components/ui/button";

const marketingLinks = [
  { href: "#pillars", label: "What Kelela offers" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#privacy", label: "Privacy" },
  { href: "/support", label: "Support network" },
];

export function LandingHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/85 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" aria-label="Kelela home">
          <KelelaLogo />
        </Link>

        <nav aria-label="Marketing" className="hidden items-center gap-1 md:flex">
          {marketingLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-full px-3.5 py-2 text-sm font-medium text-body transition-colors hover:bg-brand-50 hover:text-ink"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/dashboard"
            className={buttonClasses("outline", "sm", "hidden sm:inline-flex")}
          >
            Demo workspace
          </Link>
          <Link href="/dashboard" className={buttonClasses("primary", "sm")}>
            Explore Your Safety Space
            <Icon name="ArrowRight" size={16} className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </header>
  );
}
