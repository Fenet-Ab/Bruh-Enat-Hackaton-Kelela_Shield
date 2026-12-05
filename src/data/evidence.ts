import type { EvidenceItem } from "@/types";

/**
 * Fictional evidence entries used to demonstrate the vault interface.
 *
 * IMPORTANT: In Phase 1 nothing here is uploaded, encrypted, verified, or
 * preserved. These entries describe sample metadata only, and `integrity` is
 * intentionally reported as "not-verified" for every item.
 */
export const sampleEvidence: EvidenceItem[] = [
  {
    id: "ev-sample-01",
    name: "message-thread-screenshot-01.png",
    type: "screenshot",
    mimeType: "image/png",
    sizeBytes: 412_000,
    addedAt: "2026-11-19T09:30:00",
    description:
      "Screenshot of the first three messages, including the sender's account name and time.",
    linkedIncidentId: "inc-sample-01",
    integrity: "not-verified",
    isSample: true,
  },
  {
    id: "ev-sample-02",
    name: "message-thread-screenshot-02.png",
    type: "screenshot",
    mimeType: "image/png",
    sizeBytes: 388_500,
    addedAt: "2026-11-23T09:10:00",
    description:
      "Screenshot of later messages, showing the reference to the workplace area.",
    linkedIncidentId: "inc-sample-01",
    integrity: "not-verified",
    isSample: true,
  },
  {
    id: "ev-sample-03",
    name: "demand-message-note.txt",
    type: "note",
    mimeType: "text/plain",
    sizeBytes: 1_240,
    addedAt: "2026-11-24T15:10:00",
    description:
      "Typed summary of the payment demand, written by hand rather than saved as an image.",
    linkedIncidentId: "inc-sample-02",
    integrity: "not-verified",
    isSample: true,
  },
  {
    id: "ev-sample-04",
    name: "copied-profile-page.url",
    type: "link",
    mimeType: "text/uri-list",
    sizeBytes: 180,
    addedAt: "2026-11-12T13:40:00",
    description:
      "Link to the account that appears to be copying the user's profile, saved as a plain link.",
    linkedIncidentId: "inc-sample-03",
    integrity: "not-verified",
    isSample: true,
  },
];

export function getEvidenceById(id: string): EvidenceItem | undefined {
  return sampleEvidence.find((item) => item.id === id);
}

export function getEvidenceForIncident(ids: string[]): EvidenceItem[] {
  return sampleEvidence.filter((item) => ids.includes(item.id));
}
