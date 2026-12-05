import type { Metadata } from "next";
import { TelegramShieldBot } from "@/components/telegram/telegram-shieldbot";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = {
  title: "Telegram ShieldBot",
};

export default function TelegramPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Telegram ShieldBot"
        title="Get a first assessment from a chat you already use"
        description="The ShieldBot passes a message through the same ActionBridge analysis as the web app and replies with a sanitised assessment, a short safety checklist, and an optional case reference. It never sees an anonymous sender's identity, and this build is honest about whether a real bot is connected."
      />

      <TelegramShieldBot />
    </div>
  );
}
