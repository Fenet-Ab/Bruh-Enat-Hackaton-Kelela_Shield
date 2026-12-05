import type { Metadata } from "next";
import { SupportDirectory } from "@/components/support/support-directory";
import { Alert, SampleTag } from "@/components/ui/alert";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = {
  title: "Support Network",
};

export default function SupportPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Support Network"
        title="Find the kind of support that fits"
        description="Services grouped by category, so you can see what kinds of help exist before deciding whether to make contact."
        actions={<SampleTag />}
      />

      <Alert tone="caution" title="Every entry here is a placeholder">
        No real organisation names, phone numbers, addresses, or opening hours
        are listed in this phase. Real support contacts must be independently
        verified with each service before launch, and availability can change at
        any time.
      </Alert>

      <Alert tone="note" title="Contacting a service is always your choice">
        Kelela does not contact anyone on your behalf and does not share your
        information with any service. You decide whether, when, and how to reach
        out.
      </Alert>

      <SupportDirectory />
    </div>
  );
}
