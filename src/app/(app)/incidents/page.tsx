import type { Metadata } from "next";
import Link from "next/link";
import { Alert } from "@/components/ui/alert";
import { buttonClasses } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { PageHeader } from "@/components/ui/page-header";
import { CaseDashboard } from "@/components/incidents/case-dashboard";

export const metadata: Metadata = {
  title: "Case workspace",
};

export default function IncidentsPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Case workspace"
        title="Your cases"
        description="A private space to organise what happened — recorded events, notes, and a register of evidence you keep yourself. You decide what is saved."
        actions={
          <Link href="/actionbridge" className={buttonClasses("primary", "sm")}>
            New assessment
            <Icon name="ArrowRight" size={14} className="h-3.5 w-3.5" />
          </Link>
        }
      />

      <Alert tone="note" title="You stay in control">
        A case belongs to your account and is only visible to you. Kelela never
        creates, edits, or shares a case on its own, and nothing is saved until
        you decide to save it.
      </Alert>

      <CaseDashboard />
    </div>
  );
}
