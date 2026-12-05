import type { Incident } from "@/types";

/**
 * Fictional demonstration incidents.
 *
 * These entries do not describe real people or real cases. They exist so the
 * interface can be reviewed with realistic content. Every record is flagged
 * with `isSample: true`, and the UI surfaces that flag to the user.
 */
export const sampleIncidents: Incident[] = [
  {
    id: "inc-sample-01",
    reference: "SAMPLE-1042",
    title: "Repeated threatening messages on a social platform",
    category: "threats",
    status: "in-progress",
    priority: "elevated",
    summary:
      "A series of escalating direct messages from an account claiming to know the user's workplace.",
    description:
      "Over four days I received messages from an account I do not recognise. The messages started as insults and then mentioned the area where I work. I have not replied. The account sent seven messages in total, and the last one was sent late at night.",
    platform: "Social messaging",
    createdAt: "2026-11-18T19:40:00",
    updatedAt: "2026-11-23T09:12:00",
    isSample: true,
    timeline: [
      {
        id: "tl-01",
        timestamp: "2026-11-18T19:40:00",
        title: "First contact",
        detail:
          "Received an opening message from an unfamiliar account. No reply was sent.",
      },
      {
        id: "tl-02",
        timestamp: "2026-11-20T08:15:00",
        title: "Messages continued",
        detail:
          "Three further messages arrived. Tone became more targeted and personal.",
      },
      {
        id: "tl-03",
        timestamp: "2026-11-22T23:05:00",
        title: "Reference to workplace area",
        detail:
          "A message mentioned the general area of the user's workplace. No specific address was shared.",
      },
      {
        id: "tl-04",
        timestamp: "2026-11-23T09:12:00",
        title: "Records organised",
        detail:
          "Screenshots of each message were saved to the demo evidence list for reference.",
      },
    ],
    notes: [
      {
        id: "note-01",
        createdAt: "2026-11-19T10:02:00",
        author: "Demo user",
        body: "I have not responded to any message. A friend suggested I write down what happened while it is still recent.",
      },
      {
        id: "note-02",
        createdAt: "2026-11-23T09:20:00",
        author: "Demo user",
        body: "Considering whether to report the account to the platform. Would like to understand the options first.",
      },
    ],
    actionPlan: [
      {
        id: "ap-01",
        title: "Do not reply to the account",
        detail:
          "Engaging can increase contact. Keeping distance gives you more control over the pace.",
        completed: true,
      },
      {
        id: "ap-02",
        title: "Save copies of the messages",
        detail:
          "Keep the original messages and export or screenshot them somewhere you can find them later.",
        completed: true,
      },
      {
        id: "ap-03",
        title: "Review account privacy settings",
        detail:
          "Limit who can see contact details, work information, and friend lists on the platform.",
        completed: false,
      },
      {
        id: "ap-04",
        title: "Consider a platform report",
        detail:
          "Reporting through the platform is optional. You can review what it involves before deciding.",
        completed: false,
      },
    ],
    evidenceIds: ["ev-sample-01", "ev-sample-02"],
  },
  {
    id: "inc-sample-02",
    reference: "SAMPLE-1043",
    title: "Threat to share a private conversation",
    category: "image-abuse",
    status: "open",
    priority: "elevated",
    summary:
      "A former contact is threatening to forward a private conversation unless they receive payment.",
    description:
      "Someone I used to talk to says they will send a private conversation to my family unless I send money. I have not sent anything. I am not sure what they actually have.",
    platform: "Messaging app",
    createdAt: "2026-11-24T14:05:00",
    updatedAt: "2026-11-25T08:30:00",
    isSample: true,
    timeline: [
      {
        id: "tl-11",
        timestamp: "2026-11-24T14:05:00",
        title: "Demand received",
        detail:
          "Message requested payment and referenced a private conversation. No payment was made.",
      },
      {
        id: "tl-12",
        timestamp: "2026-11-25T08:30:00",
        title: "No further contact yet",
        detail:
          "No new messages since. The user has not replied and is considering next steps.",
      },
    ],
    notes: [
      {
        id: "note-11",
        createdAt: "2026-11-24T15:00:00",
        author: "Demo user",
        body: "I did not send money. I want to understand what my options are before doing anything else.",
      },
    ],
    actionPlan: [
      {
        id: "ap-11",
        title: "Do not send money",
        detail:
          "Paying a demand does not reliably stop further demands and can increase pressure.",
        completed: true,
      },
      {
        id: "ap-12",
        title: "Preserve the original messages",
        detail:
          "Keep the message exactly as received, including the sender's account name and the date.",
        completed: false,
      },
      {
        id: "ap-13",
        title: "Review guidance before replying",
        detail:
          "If you decide to respond, keep it brief and avoid sharing new personal details.",
        completed: false,
      },
    ],
    evidenceIds: ["ev-sample-03"],
  },
  {
    id: "inc-sample-03",
    reference: "SAMPLE-1044",
    title: "Profile using my name and photos",
    category: "impersonation",
    status: "monitoring",
    priority: "moderate",
    summary:
      "An account is using the user's name and public photos to contact other people.",
    description:
      "Two acquaintances told me they were messaged by an account using my name and some photos I had posted publicly. I still have my own account and have not lost access to it.",
    platform: "Social platform",
    createdAt: "2026-11-10T11:20:00",
    updatedAt: "2026-11-15T17:45:00",
    isSample: true,
    timeline: [
      {
        id: "tl-21",
        timestamp: "2026-11-10T11:20:00",
        title: "Told by a friend",
        detail:
          "A friend reported being contacted by what appears to be a copy of the user's profile.",
      },
      {
        id: "tl-22",
        timestamp: "2026-11-12T13:00:00",
        title: "Pattern confirmed",
        detail:
          "A second acquaintance described a similar message from the same account.",
      },
      {
        id: "tl-23",
        timestamp: "2026-11-15T17:45:00",
        title: "Warned contacts",
        detail:
          "Contacts were informed by the user that the account is not genuine.",
      },
    ],
    notes: [
      {
        id: "note-21",
        createdAt: "2026-11-13T09:10:00",
        author: "Demo user",
        body: "I am keeping my own account and have told people I know to check with me directly.",
      },
    ],
    actionPlan: [
      {
        id: "ap-21",
        title: "Tell contacts about the copy account",
        detail:
          "Letting people know directly reduces the chance they act on messages from the impostor.",
        completed: true,
      },
      {
        id: "ap-22",
        title: "Look at the platform's impersonation reporting",
        detail:
          "Most platforms have a specific route for reporting accounts that copy another person.",
        completed: false,
      },
      {
        id: "ap-23",
        title: "Review what is publicly visible",
        detail:
          "Reducing public photo and profile visibility can make copying harder.",
        completed: false,
      },
    ],
    evidenceIds: ["ev-sample-04"],
  },
  {
    id: "inc-sample-04",
    reference: "SAMPLE-1045",
    title: "Unwanted repeated contact",
    category: "harassment",
    status: "new",
    priority: "moderate",
    summary:
      "A person has been creating new accounts to continue contacting the user after being blocked.",
    description:
      "I blocked one account, and two more were created to message me. The messages are not threatening yet, but they are constant and I feel watched.",
    platform: "Social messaging",
    createdAt: "2026-12-01T21:15:00",
    updatedAt: "2026-12-01T21:15:00",
    isSample: true,
    timeline: [
      {
        id: "tl-31",
        timestamp: "2026-12-01T21:15:00",
        title: "Record created",
        detail:
          "The situation was described and saved as a new record. No action taken yet.",
      },
    ],
    notes: [],
    actionPlan: [
      {
        id: "ap-31",
        title: "Note when each new account appears",
        detail:
          "Recording dates helps show a pattern if you later decide to report it.",
        completed: false,
      },
      {
        id: "ap-32",
        title: "Review blocking and filtering tools",
        detail:
          "Some platforms allow you to filter messages from accounts you do not follow.",
        completed: false,
      },
    ],
    evidenceIds: [],
  },
  {
    id: "inc-sample-05",
    reference: "SAMPLE-1046",
    title: "Personal details shared in a group",
    category: "doxxing",
    status: "resolved",
    priority: "low",
    summary:
      "A phone number and neighbourhood were posted in a group chat. The post was later removed.",
    description:
      "Someone posted my phone number and the area I live in inside a group chat. I asked the group admin to remove it, and it was removed the same day.",
    platform: "Group chat",
    createdAt: "2026-10-28T16:00:00",
    updatedAt: "2026-11-02T10:30:00",
    isSample: true,
    timeline: [
      {
        id: "tl-41",
        timestamp: "2026-10-28T16:00:00",
        title: "Details posted",
        detail:
          "Phone number and general neighbourhood were shared in a group of around forty people.",
      },
      {
        id: "tl-42",
        timestamp: "2026-10-28T18:20:00",
        title: "Requested removal",
        detail: "The user asked the group administrator to remove the message.",
      },
      {
        id: "tl-43",
        timestamp: "2026-10-29T09:00:00",
        title: "Message removed",
        detail: "The message was deleted from the group.",
      },
      {
        id: "tl-44",
        timestamp: "2026-11-02T10:30:00",
        title: "Marked resolved",
        detail:
          "Marked as resolved. The record is kept in case something similar happens again.",
      },
    ],
    notes: [
      {
        id: "note-41",
        createdAt: "2026-11-02T10:32:00",
        author: "Demo user",
        body: "Keeping this record even though it is resolved, in case it helps later.",
      },
    ],
    actionPlan: [
      {
        id: "ap-41",
        title: "Confirm the content is removed",
        detail: "Checked that the post is no longer visible in the group.",
        completed: true,
      },
      {
        id: "ap-42",
        title: "Consider a new contact number",
        detail:
          "Optional. Some people prefer to change the shared number rather than keep using it.",
        completed: true,
      },
    ],
    evidenceIds: [],
  },
];

export function getIncidentById(id: string): Incident | undefined {
  return sampleIncidents.find((incident) => incident.id === id);
}
