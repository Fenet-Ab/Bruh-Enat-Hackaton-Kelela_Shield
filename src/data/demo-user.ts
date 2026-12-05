import { DEMO_USER_NAME, DEMO_WORKSPACE_LABEL } from "@/lib/constants";

/**
 * Phase 1 has no authentication. This object describes a clearly labelled
 * local demo workspace that is used to render the interface.
 */
export interface DemoUser {
  name: string;
  initials: string;
  workspaceLabel: string;
  preferredLanguage: string;
  isSample: true;
}

export const demoUser: DemoUser = {
  name: DEMO_USER_NAME,
  initials: "DU",
  workspaceLabel: DEMO_WORKSPACE_LABEL,
  preferredLanguage: "English",
  isSample: true,
};
