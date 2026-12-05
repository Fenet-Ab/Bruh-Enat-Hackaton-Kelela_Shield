import type {
  LanguageOption,
  SafetyQuestion,
  SituationOption,
} from "@/types";

/* ------------------------------------------------------------------ */
/* Step 1 — situations                                                  */
/* ------------------------------------------------------------------ */

export const situationOptions: SituationOption[] = [
  {
    id: "threats",
    title: "Someone is threatening me",
    description:
      "Direct threats, intimidation, or messages meant to frighten you.",
    icon: "AlertTriangle",
  },
  {
    id: "image-threat",
    title: "Someone is threatening to share private images or information",
    description:
      "Pressure or blackmail involving private photos, conversations, or details.",
    icon: "ImageOff",
  },
  {
    id: "content-shared",
    title: "My private content has already been shared",
    description:
      "Content was posted or sent onward without your agreement.",
    icon: "SendHorizontal",
  },
  {
    id: "impersonation",
    title: "Someone is impersonating me",
    description:
      "A fake account or profile is using your name, photos, or identity.",
    icon: "UserX",
  },
  {
    id: "harassment",
    title: "I am experiencing harassment or stalking",
    description:
      "Repeated unwanted contact, monitoring, or being followed online.",
    icon: "MessageSquareWarning",
  },
  {
    id: "unsure",
    title: "I am not sure what is happening",
    description:
      "Something feels wrong but you are not sure how to describe it yet.",
    icon: "HelpCircle",
  },
];

/* ------------------------------------------------------------------ */
/* Step 2 — language                                                    */
/* ------------------------------------------------------------------ */

export const languageOptions: LanguageOption[] = [
  { code: "am", label: "Amharic", nativeLabel: "አማርኛ" },
  { code: "en", label: "English", nativeLabel: "English" },
  {
    code: "mixed",
    label: "Amharish (mixed Amharic and English)",
    nativeLabel: "አማርኛ / English",
  },
  { code: "other", label: "Other", nativeLabel: "Other" },
];

/* ------------------------------------------------------------------ */
/* Step 3 — safety questions                                            */
/* ------------------------------------------------------------------ */

export const safetyQuestions: SafetyQuestion[] = [
  {
    id: "demand",
    prompt: "Has anyone demanded money, images, or another action from you?",
    context:
      "Demands are often used to apply pressure. There is no obligation to meet them.",
  },
  {
    id: "physical-threat",
    prompt: "Has someone threatened immediate physical harm?",
    context:
      "This helps Kelela suggest the right kind of support, including in-person options.",
  },
  {
    id: "content-shared",
    prompt: "Has private content already been shared?",
    context:
      "Knowing this changes which preservation and reporting steps are most relevant.",
  },
  {
    id: "unsafe-now",
    prompt: "Do you feel physically unsafe right now?",
    context:
      "If you do, in-person support is more important than anything on this screen.",
  },
];

/**
 * Client-side guard for the description field. Kept in step with the backend's
 * effective limit (`ACTIONBRIDGE_MAX_DESCRIPTION_LENGTH`) so valid input is
 * never rejected after the user has finished typing.
 */
export const MAX_DESCRIPTION_LENGTH = 5000;
