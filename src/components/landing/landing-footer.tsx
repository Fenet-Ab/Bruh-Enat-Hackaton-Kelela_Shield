import Link from "next/link";
import { KelelaLogo } from "@/components/brand/kelela-logo";
import { NOT_EMERGENCY_DISCLAIMER, PRIVACY_PRINCIPLES } from "@/lib/constants";

const footerLinks = [
  {
    heading: "Product",
    links: [
      { href: "/dashboard", label: "Dashboard" },
      { href: "/actionbridge", label: "ActionBridge" },
      { href: "/incidents", label: "Incident workspace" },
      { href: "/evidence", label: "Evidence Vault" },
    ],
  },
  {
    heading: "Learn and connect",
    links: [
      { href: "/safety-center", label: "Digital safety centre" },
      { href: "/support", label: "Support network" },
      { href: "#privacy", label: "Privacy principles" },
      { href: "/settings", label: "Settings and privacy" },
    ],
  },
];

export function LandingFooter() {
  return (
    <footer className="border-t border-line bg-surface-2/70">
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr]">
          <div className="max-w-sm space-y-4">
            <KelelaLogo />
            <p className="text-sm leading-relaxed text-body">
              Kelela helps women understand technology-facilitated
              gender-based violence, respond in their own time, and keep
              control of their information.
            </p>
            <ul className="space-y-1.5 text-xs text-subtle">
              {PRIVACY_PRINCIPLES.slice(0, 2).map((principle) => (
                <li key={principle.title} className="flex gap-2">
                  <span aria-hidden="true" className="mt-1.5 h-1 w-1 rounded-full bg-brand-400" />
                  {principle.title}
                </li>
              ))}
            </ul>
          </div>

          {footerLinks.map((group) => (
            <nav key={group.heading} aria-label={group.heading}>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-ink">
                {group.heading}
              </h2>
              <ul className="mt-3 space-y-2">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-body transition-colors hover:text-brand-700"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-10 space-y-3 border-t border-line pt-6">
          <p className="max-w-3xl text-xs leading-relaxed text-subtle">
            {NOT_EMERGENCY_DISCLAIMER}
          </p>
          <p className="max-w-3xl text-xs leading-relaxed text-subtle">
            Kelela provides general information and suggested next steps. It is
            not legal advice and does not replace professional support. Kelela
            does not claim to be anonymous, to remove content automatically, or
            to guarantee anyone&apos;s safety.
          </p>
          <p className="text-xs text-subtle">
            © {new Date().getFullYear()} Kelela (ከለላ) · Phase 1 frontend
            demonstration
          </p>
        </div>
      </div>
    </footer>
  );
}
