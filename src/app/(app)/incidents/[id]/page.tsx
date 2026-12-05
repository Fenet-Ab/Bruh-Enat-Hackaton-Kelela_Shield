import type { Metadata } from "next";
import { CaseWorkspace } from "@/components/incidents/case-workspace";

export const metadata: Metadata = {
  title: "Case",
};

/**
 * A single case. All data is fetched client-side from the authenticated API so
 * the workspace reflects the signed-in user's own record only; ownership is
 * enforced by the backend (a case that is not yours returns 404).
 */
export default async function CaseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <CaseWorkspace incidentId={id} />;
}
