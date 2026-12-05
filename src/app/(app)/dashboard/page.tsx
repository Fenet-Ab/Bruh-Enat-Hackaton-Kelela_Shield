import Link from "next/link";
import type { Metadata } from "next";
import { Alert, SampleTag } from "@/components/ui/alert";
import { Card, CardContent } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { PageHeader, SectionHeading } from "@/components/ui/page-header";
import { IncidentCard } from "@/components/incidents/incident-card";
import { MvpOverview } from "@/components/mvp/mvp-overview";
import { buttonClasses } from "@/components/ui/button";
import { demoUser } from "@/data/demo-user";
import { sampleIncidents } from "@/data/incidents";
import { PRIVACY_PRINCIPLES } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Dashboard",
};

const recentIncidents = [...sampleIncidents]
  .sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  )
  .slice(0, 3);

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="SafeSpace"
        title={`Welcome, ${demoUser.name}`}
        description="This is your starting point. You do not need to have experienced anything to use Kelela — the safety checklist is just as useful before an incident as after one."
        actions={<SampleTag />}
      />

      {/* What would you like help with today? */}
      <section aria-labelledby="help-today" className="space-y-4">
        <div>
          <h2
            id="help-today"
            className="text-xl font-semibold tracking-tight text-ink"
          >
            What would you like help with today?
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-body">
            Choose whichever feels closest to where you are right now. You can
            change your mind at any point.
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
          <Card className="relative overflow-hidden border-brand-100 bg-gradient-to-br from-brand-950 to-brand-800">
            <CardContent className="flex h-full flex-col gap-5 p-6 pt-6 sm:p-8">
              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-lavender-200">
                <Icon name="Route" size={14} className="h-3.5 w-3.5" />
                Kelela ActionBridge
              </span>

              <div className="space-y-3">
                <h3 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
                  Understand a situation and plan your next steps
                </h3>
                <p className="max-w-xl text-sm leading-relaxed text-brand-100/85">
                  Describe what is happening in your own words. ActionBridge
                  suggests an ordered, optional response plan covering safety,
                  accounts, records, reporting, and support.
                </p>
              </div>

              <ul className="flex flex-wrap gap-2 text-xs text-lavender-200">
                {[
                  "Amharic, English, or mixed",
                  "No images required",
                  "Nothing sent anywhere",
                ].map((item) => (
                  <li
                    key={item}
                    className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1"
                  >
                    {item}
                  </li>
                ))}
              </ul>

              <div className="mt-auto flex flex-wrap gap-3 pt-1">
                <Link
                  href="/actionbridge"
                  className={buttonClasses(
                    "secondary",
                    "md",
                    "bg-lavender-200 text-brand-900 hover:bg-lavender-300",
                  )}
                >
                  Start ActionBridge
                  <Icon name="ArrowRight" size={16} className="h-4 w-4" />
                </Link>
                <Link
                  href="/incidents"
                  className={buttonClasses(
                    "ghost",
                    "md",
                    "text-lavender-200 hover:bg-white/10 hover:text-white",
                  )}
                >
                  View incident records
                </Link>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex h-full flex-col gap-4 p-6 pt-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-safe-50 text-safe-600">
                <Icon name="ShieldCheck" size={20} className="h-5 w-5" />
              </span>
              <div className="space-y-2">
                <h3 className="text-base font-semibold text-ink">
                  Digital Safety Check
                </h3>
                <p className="text-sm leading-relaxed text-body">
                  A practical checklist covering accounts, passwords, social
                  privacy, devices, exposure, and safe communication.
                </p>
              </div>
              <div className="mt-auto pt-2">
                <Link
                  href="/safety-center"
                  className={buttonClasses("outline", "md", "w-full")}
                >
                  Open the checklist
                  <Icon name="ArrowRight" size={16} className="h-4 w-4" />
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Live protected records from the Kelela API */}
      <MvpOverview />

      {/* Recent incidents */}
      <section aria-labelledby="recent-incidents" className="space-y-4">
        <SectionHeading
          title="Recent incident records"
          description={
            <span className="inline-flex flex-wrap items-center gap-2">
              Fictional demonstration records, so you can see how the workspace
              behaves.
              <SampleTag />
            </span>
          }
          action={
            <Link
              href="/incidents"
              className={buttonClasses("ghost", "sm")}
            >
              All records
              <Icon name="ArrowRight" size={14} className="h-3.5 w-3.5" />
            </Link>
          }
        />

        {recentIncidents.length === 0 ? (
          <Alert tone="note" title="No records yet">
            Incident records appear here once you choose to create one. Kelela
            never creates a record without your decision.
          </Alert>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {recentIncidents.map((incident) => (
              <li key={incident.id}>
                <IncidentCard incident={incident} />
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Quick links + privacy */}
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section aria-labelledby="quick-links" className="space-y-4">
          <SectionHeading
            title="Quick links"
            description="The other pillars of your safety space."
          />
          <div id="quick-links" className="grid gap-4 sm:grid-cols-2">
            <QuickLink
              href="/evidence"
              icon="Archive"
              title="Evidence Vault"
              description="Organise supporting records if you decide you want them."
            />
            <QuickLink
              href="/image-dna"
              icon="Image"
              title="Image DNA"
              description="Fingerprint an image locally and compare it for similarity — no upload."
            />
            <QuickLink
              href="/support"
              icon="HeartHandshake"
              title="Support Network"
              description="Browse categories of local support services."
            />
          </div>
        </section>

        <section aria-labelledby="privacy-principles" className="space-y-4">
          <SectionHeading title="Privacy principles" />
          <Card>
            <CardContent className="space-y-4 p-6 pt-6">
              {PRIVACY_PRINCIPLES.map((principle) => (
                <div key={principle.title} className="flex gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                    <Icon name="Check" size={12} className="h-3 w-3" />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-ink">
                      {principle.title}
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-body">
                      {principle.detail}
                    </p>
                  </div>
                </div>
              ))}
              <Link
                href="/settings"
                className="inline-flex items-center gap-1.5 pt-1 text-sm font-medium text-brand-700 hover:text-brand-800"
              >
                Read the full privacy explanation
                <Icon name="ArrowRight" size={14} className="h-3.5 w-3.5" />
              </Link>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}

function QuickLink({
  href,
  icon,
  title,
  description,
}: {
  href: string;
  icon: string;
  title: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className="group flex flex-col rounded-2xl border border-line bg-surface p-5 shadow-soft transition-colors hover:border-brand-300"
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
        <Icon name={icon} size={18} className="h-[18px] w-[18px]" />
      </span>
      <h3 className="mt-4 text-sm font-semibold text-ink">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-body">{description}</p>
      <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 transition-all group-hover:gap-2.5">
        Open
        <Icon name="ArrowRight" size={14} className="h-3.5 w-3.5" />
      </span>
    </Link>
  );
}
