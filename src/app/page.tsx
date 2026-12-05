import Link from "next/link";
import type { Metadata } from "next";
import { LandingHeader } from "@/components/landing/landing-header";
import { LandingFooter } from "@/components/landing/landing-footer";
import { HeroVisual } from "@/components/landing/hero-visual";
import { buttonClasses } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { PRIVACY_PRINCIPLES } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Kelela (ከለላ) — Your safety online deserves more than a report button",
};

const problems = [
  {
    icon: "MessageSquareWarning",
    title: "Harassment and intimidation",
    detail:
      "Abusive messages, threats, and pile-ons that arrive continuously and leave little room to think.",
  },
  {
    icon: "ImageOff",
    title: "Pressure involving private content",
    detail:
      "Threats to share private images or conversations, used to force a decision under pressure.",
  },
  {
    icon: "UserX",
    title: "Impersonation and exposure",
    detail:
      "Fake accounts using your name, or personal details posted where you never intended them to be.",
  },
  {
    icon: "Languages",
    title: "Threats in unfamiliar language",
    detail:
      "Abuse written in a language you do not read fluently, making it hard to judge how serious it is.",
  },
  {
    icon: "HelpCircle",
    title: "Not knowing what to do next",
    detail:
      "Knowing something is wrong, but not knowing which of the many possible steps actually helps.",
  },
  {
    icon: "Route",
    title: "Fragmented pathways to help",
    detail:
      "Reporting tools, legal options, and support services sit in different places with no shared route.",
  },
];

const pillars = [
  {
    icon: "ShieldCheck",
    name: "SafeSpace",
    amharic: "የደህንነት ቦታ",
    detail:
      "A calm starting point for digital safety assistance, whether or not anything has happened yet.",
    href: "/dashboard",
  },
  {
    icon: "Route",
    name: "ActionBridge",
    amharic: "ድልድይ",
    detail:
      "Multilingual threat understanding with an ordered, optional response plan you can work through at your own pace.",
    href: "/actionbridge",
  },
  {
    icon: "Archive",
    name: "Evidence Vault",
    amharic: "የማስረጃ ማከማቻ",
    detail:
      "A place to organise incident records and supporting material, under your control and only if you choose.",
    href: "/evidence",
  },
  {
    icon: "HeartHandshake",
    name: "Support Network",
    amharic: "የድጋፍ ኔትወርክ",
    detail:
      "A directory of categories of local support, so you can find the right kind of help and approach it when ready.",
    href: "/support",
  },
];

const journey = [
  {
    title: "Understand the situation",
    detail:
      "Describe what is happening in your own words, in Amharic, English, or a mixture of both.",
  },
  {
    title: "Get a response plan",
    detail:
      "Receive an ordered set of suggestions covering safety, accounts, records, reporting, and support.",
  },
  {
    title: "Organise important records",
    detail:
      "Keep the details that matter in one place, so nothing depends on remembering everything yourself.",
  },
  {
    title: "Explore support options",
    detail:
      "Look at the categories of support that fit your situation, with no obligation to contact anyone.",
  },
];

const kelelaDoesNotClaim = [
  "Kelela does not make you completely anonymous.",
  "Kelela does not guarantee that private information stays private.",
  "Kelela does not promise anyone's safety.",
  "Kelela does not remove content from platforms automatically.",
  "Kelela is not a legal adviser, a counsellor, or an emergency service.",
];

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <LandingHeader />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 -top-40 h-96 bg-gradient-to-b from-lavender-100/70 to-transparent"
          />
          <div className="relative mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
            <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
              <div className="max-w-xl">
                <span className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700">
                  <Icon name="Shield" size={14} className="h-3.5 w-3.5" />
                  Privacy-first · Built for women in Ethiopia
                </span>

                <h1 className="mt-6 text-4xl font-semibold leading-[1.1] tracking-tight text-ink sm:text-5xl">
                  Your safety online deserves more than a report button.
                </h1>

                <p className="mt-6 text-lg leading-relaxed text-body">
                  Kelela helps women understand digital threats, take informed
                  action, organise important incident records, and discover
                  trusted support — all while keeping control of their choices.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Link
                    href="/dashboard"
                    className={buttonClasses("primary", "lg")}
                  >
                    Explore Your Safety Space
                    <Icon name="ArrowRight" size={18} className="h-[18px] w-[18px]" />
                  </Link>
                  <Link
                    href="#how-it-works"
                    className={buttonClasses("outline", "lg")}
                  >
                    How Kelela Works
                  </Link>
                </div>

                <p className="mt-6 text-sm leading-relaxed text-subtle">
                  Start with the digital safety checklist even if nothing has
                  happened. Kelela is designed to be useful before an incident,
                  not only after one.
                </p>
              </div>

              <div className="lg:pl-4">
                <HeroVisual />
              </div>
            </div>
          </div>
        </section>

        {/* Problem */}
        <section className="border-y border-line bg-surface">
          <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
                The problem
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-ink">
                Technology-facilitated abuse is confusing by design
              </h2>
              <p className="mt-4 leading-relaxed text-body">
                The difficulty is rarely a single missing feature. It is that
                the harm, the evidence, and the available help are spread
                across platforms, languages, and institutions — often while a
                person is under pressure.
              </p>
            </div>

            <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {problems.map((problem) => (
                <li
                  key={problem.title}
                  className="rounded-2xl border border-line bg-canvas p-5"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-brand-100 bg-brand-50 text-brand-700">
                    <Icon name={problem.icon} size={18} className="h-[18px] w-[18px]" />
                  </span>
                  <h3 className="mt-4 text-sm font-semibold text-ink">
                    {problem.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-body">
                    {problem.detail}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Solution / pillars */}
        <section id="pillars" className="scroll-mt-20">
          <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
                The four pillars
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-ink">
                One platform, four connected parts
              </h2>
              <p className="mt-4 leading-relaxed text-body">
                Each pillar works on its own. Together they follow the path
                from &ldquo;something is wrong&rdquo; to &ldquo;I know what my
                options are&rdquo;.
              </p>
            </div>

            <ul className="mt-10 grid gap-4 md:grid-cols-2">
              {pillars.map((pillar, index) => (
                <li key={pillar.name}>
                  <Link
                    href={pillar.href}
                    className="group flex h-full flex-col rounded-2xl border border-line bg-surface p-6 shadow-soft transition-colors hover:border-brand-300"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-800 text-white">
                        <Icon name={pillar.icon} size={20} className="h-5 w-5" />
                      </span>
                      <div>
                        <h3 className="text-base font-semibold text-ink">
                          {pillar.name}
                        </h3>
                        <p lang="am" className="font-ethiopic text-xs text-brand-600">
                          {pillar.amharic}
                        </p>
                      </div>
                      <span className="ml-auto text-xs font-medium text-subtle">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <p className="mt-4 text-sm leading-relaxed text-body">
                      {pillar.detail}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 group-hover:gap-2.5 transition-all">
                      Open {pillar.name}
                      <Icon name="ArrowRight" size={16} className="h-4 w-4" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* How it works */}
        <section
          id="how-it-works"
          className="scroll-mt-20 border-y border-line bg-brand-950"
        >
          <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-lavender-300">
                How it works
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white">
                A simple journey, at your pace
              </h2>
              <p className="mt-4 leading-relaxed text-brand-100/85">
                You can stop at any point. Every step is optional, and nothing
                is sent anywhere without your decision.
              </p>
            </div>

            <ol className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {journey.map((step, index) => (
                <li
                  key={step.title}
                  className="relative rounded-2xl border border-white/10 bg-white/5 p-5"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-lavender-200 text-sm font-semibold text-brand-900">
                    {index + 1}
                  </span>
                  <h3 className="mt-4 text-sm font-semibold text-white">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-brand-100/80">
                    {step.detail}
                  </p>
                </li>
              ))}
            </ol>

            <div className="mt-10">
              <Link
                href="/actionbridge"
                className={buttonClasses(
                  "secondary",
                  "lg",
                  "bg-lavender-200 text-brand-900 hover:bg-lavender-300",
                )}
              >
                Try the ActionBridge walkthrough
                <Icon name="ArrowRight" size={18} className="h-[18px] w-[18px]" />
              </Link>
            </div>
          </div>
        </section>

        {/* Privacy and trust */}
        <section id="privacy" className="scroll-mt-20">
          <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
            <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr]">
              <div className="max-w-xl">
                <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
                  Privacy and trust
                </p>
                <h2 className="mt-3 text-3xl font-semibold tracking-tight text-ink">
                  Built around decisions you keep making
                </h2>
                <p className="mt-4 leading-relaxed text-body">
                  Safety tools often ask people to hand over control in order to
                  get help. Kelela is designed the other way round: you should
                  always be able to see what is happening and choose what comes
                  next.
                </p>

                <ul className="mt-8 space-y-4">
                  {PRIVACY_PRINCIPLES.map((principle) => (
                    <li key={principle.title} className="flex gap-3">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-safe-50 text-safe-600">
                        <Icon name="Check" size={13} className="h-3.5 w-3.5" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-ink">
                          {principle.title}
                        </p>
                        <p className="mt-1 text-sm leading-relaxed text-body">
                          {principle.detail}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-line bg-surface p-6 shadow-soft sm:p-8">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface-2 text-ink">
                    <Icon name="ShieldAlert" size={18} className="h-[18px] w-[18px]" />
                  </span>
                  <h3 className="text-base font-semibold text-ink">
                    What Kelela does not claim
                  </h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-body">
                  Being precise about limits is part of being trustworthy. These
                  statements are intentional:
                </p>
                <ul className="mt-5 space-y-3">
                  {kelelaDoesNotClaim.map((item) => (
                    <li
                      key={item}
                      className="flex gap-3 border-b border-line pb-3 text-sm leading-relaxed text-body last:border-0 last:pb-0"
                    >
                      <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-line-strong" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Closing call to action */}
        <section className="border-t border-line bg-lavender-50">
          <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
            <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-brand-100 bg-surface p-8 shadow-soft lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <h2 className="text-2xl font-semibold tracking-tight text-ink">
                  Start where you feel comfortable
                </h2>
                <p className="mt-3 leading-relaxed text-body">
                  You can begin with a preventive safety check, or with a
                  situation you are trying to understand. Neither is the
                  &ldquo;right&rdquo; way in.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link href="/safety-center" className={buttonClasses("outline", "lg")}>
                  Digital Safety Check
                </Link>
                <Link href="/dashboard" className={buttonClasses("primary", "lg")}>
                  Enter the safety space
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
}
