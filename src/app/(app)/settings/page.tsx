import type { Metadata } from "next";
import { SettingsPanel } from "@/components/settings/settings-panel";
import { SampleTag } from "@/components/ui/alert";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = {
  title: "Settings & Privacy",
};

export default function SettingsPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Settings & Privacy"
        title="Your preferences and how your data is handled"
        description="Adjust how Kelela looks and behaves, review what this demonstration stores, and clear local values deliberately."
        actions={<SampleTag />}
      />

      <SettingsPanel />
    </div>
  );
}
