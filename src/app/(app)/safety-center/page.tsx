import type { Metadata } from "next";
import { SafetyChecklist } from "@/components/safety-center/safety-checklist";
import { Alert } from "@/components/ui/alert";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = {
  title: "Digital Safety Centre",
};

export default function SafetyCenterPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Digital Safety Centre"
        title="A practical checklist for your digital safety"
        description="Six areas to review at your own pace. This is designed to be useful whether or not anything has happened to you, and it works just as well as a preventive routine."
      />

      <Alert tone="safe" title="You do not have to do all of this at once">
        Pick the area that feels most useful today. There is no score to reach
        and no deadline. Even one change is worth making.
      </Alert>

      <SafetyChecklist />
    </div>
  );
}
