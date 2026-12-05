import type { Metadata } from "next";
import { EvidenceVault } from "@/components/evidence/evidence-vault";
import { Alert, SampleTag } from "@/components/ui/alert";
import { PageHeader } from "@/components/ui/page-header";

export const metadata: Metadata = {
  title: "Evidence Vault",
};

export default function EvidencePage() {
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Evidence Vault"
        title="Organise supporting records, in your own time"
        description="A place to group screenshots, message exports, documents, and written notes if you decide they are useful to keep. Nothing is required, and nothing is kept without your action."
        actions={<SampleTag />}
      />

      <Alert tone="critical" title="Frontend demonstration — not a storage service">
        This page is a working interface, not a secure evidence-storage service.
        Nothing you see here is encrypted, uploaded, backed up, or verified, and
        uploaded files are never transmitted anywhere. Do not use this interface
        to preserve material you may need later.
      </Alert>

      <Alert tone="note" title="What this interface will do later">
        A future phase is intended to add user-controlled preservation,
        integrity checks, and export. Until then, treat everything on this
        screen as a preview of the interface only.
      </Alert>

      <EvidenceVault />
    </div>
  );
}
