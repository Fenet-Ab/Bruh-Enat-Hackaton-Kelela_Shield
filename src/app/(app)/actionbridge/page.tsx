import type { Metadata } from "next";
import { ActionBridgeFlow } from "@/components/actionbridge/action-bridge-flow";
import { Alert } from "@/components/ui/alert";
import { Icon } from "@/components/ui/icon";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = {
  title: "ActionBridge",
};

const reassurances = [
  { icon: "EyeOff", text: "No images or files required" },
  { icon: "Globe", text: "Amharic, English, or mixed" },
  { icon: "Shield", text: "Nothing is sent anywhere" },
];

export default function ActionBridgePage() {
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Kelela ActionBridge"
        title="Understand a situation and plan a response"
        description="Answer a few optional questions and receive an ordered set of suggested next steps. You can stop at any point, go back, or start again."
      />

      <ul className="flex flex-wrap gap-2">
        {reassurances.map((item) => (
          <li
            key={item.text}
            className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-medium text-body"
          >
            <Icon name={item.icon} size={14} className="h-3.5 w-3.5 text-brand-600" />
            {item.text}
          </li>
        ))}
      </ul>

      <Alert tone="info" title="What this walkthrough is">
        ActionBridge is fully interactive in this phase, but the analysis it
        shows is fixed demonstration content rather than a real service. You can
        complete the whole flow without providing anything sensitive.
      </Alert>

      <ActionBridgeFlow />
    </div>
  );
}
