import type { ChecklistCategory } from "@/types";

/**
 * Preventive digital safety checklist.
 *
 * Written to be useful for anyone improving their digital safety, not only for
 * people who are currently experiencing abuse. Each item is short, practical,
 * and explains why it matters.
 */
export const checklistCategories: ChecklistCategory[] = [
  {
    id: "accounts",
    title: "Account security",
    description:
      "Reduce the chance that someone else can get into the accounts you use most.",
    icon: "UserCog",
    items: [
      {
        id: "accounts-1",
        title: "Review which devices are signed in to your main accounts",
        explanation:
          "Most accounts list the devices and sessions currently signed in, including ones you may not recognise.",
        recommendation:
          "Sign out of anything unfamiliar, then change that account's password.",
      },
      {
        id: "accounts-2",
        title: "Check your account recovery details",
        explanation:
          "Recovery email and phone numbers control who can regain access to your account.",
        recommendation:
          "Make sure the recovery details are ones you still control and that no one else can reach.",
      },
      {
        id: "accounts-3",
        title: "Turn on login alerts if the service offers them",
        explanation:
          "An alert about a new sign-in is often the earliest sign that someone else has access.",
        recommendation:
          "Enable notifications for new sign-ins in the security settings of important accounts.",
      },
    ],
  },
  {
    id: "passwords",
    title: "Passwords and two-factor authentication",
    description:
      "Strong, unique passwords and a second step make accounts much harder to take over.",
    icon: "KeyRound",
    items: [
      {
        id: "passwords-1",
        title: "Use a different password for each important account",
        explanation:
          "When one password is reused, a single leaked site can expose every other account that shares it.",
        recommendation:
          "Start with the accounts you care about most — email, banking, and social accounts.",
      },
      {
        id: "passwords-2",
        title: "Make important passwords long rather than complicated",
        explanation:
          "A long passphrase of several unrelated words is usually stronger and easier to remember than a short mix of symbols.",
        recommendation:
          "Aim for at least four unrelated words, and avoid names, dates, or common phrases.",
      },
      {
        id: "passwords-3",
        title: "Turn on two-factor authentication where available",
        explanation:
          "A second step means a stolen password alone is not enough to sign in.",
        recommendation:
          "Prefer an authenticator app over text message codes where the service allows it.",
      },
    ],
  },
  {
    id: "social",
    title: "Social media privacy",
    description:
      "Control who can see your activity, contact you, and find your profile.",
    icon: "Users",
    items: [
      {
        id: "social-1",
        title: "Decide who can see your friend or follower list",
        explanation:
          "Your connections can reveal who you are close to, which may not be information you want public.",
        recommendation:
          "Set your connections list to a limited audience, or hide it if the platform allows.",
      },
      {
        id: "social-2",
        title: "Review who can message you",
        explanation:
          "Open messaging makes it easier for new or unwanted accounts to reach you.",
        recommendation:
          "Where possible, restrict messages to people you follow or already know.",
      },
      {
        id: "social-3",
        title: "Check which posts reveal your location",
        explanation:
          "Photos, tags, and check-ins can build a picture of where you live, work, and spend time.",
        recommendation:
          "Turn off automatic location tagging and review older posts that show where you were.",
      },
    ],
  },
  {
    id: "device",
    title: "Device security",
    description:
      "Protect the phone or computer that holds your messages, photos, and accounts.",
    icon: "Smartphone",
    items: [
      {
        id: "device-1",
        title: "Set a screen lock with a PIN or passcode",
        explanation:
          "A screen lock is the simplest barrier if your device is lost, borrowed, or taken.",
        recommendation:
          "Use a six-digit PIN or longer passcode, and avoid obvious patterns.",
      },
      {
        id: "device-2",
        title: "Install operating system updates",
        explanation:
          "Updates close known security problems that attackers can otherwise use.",
        recommendation:
          "Turn on automatic updates, and install them when you are on a trusted connection.",
      },
      {
        id: "device-3",
        title: "Check which apps have access to your photos and location",
        explanation:
          "Apps with broad permissions can read much more than you might expect.",
        recommendation:
          "Review permissions one app at a time and remove access that is not needed.",
      },
    ],
  },
  {
    id: "exposure",
    title: "Personal information exposure",
    description:
      "Understand where your personal details appear and reduce what is easy to find.",
    icon: "Search",
    items: [
      {
        id: "exposure-1",
        title: "Search your own name and phone number",
        explanation:
          "Seeing what others can find helps you decide what to limit or remove.",
        recommendation:
          "Search from a browser you are not signed in to, and note where your details appear.",
      },
      {
        id: "exposure-2",
        title: "Remove personal details from public profiles",
        explanation:
          "Workplace, school, and neighbourhood details are commonly used to locate someone.",
        recommendation:
          "Keep these off public bio fields, and share them only in direct messages when needed.",
      },
      {
        id: "exposure-3",
        title: "Be careful with identity documents in chats",
        explanation:
          "Copies of ID documents can be reused for impersonation or fraud.",
        recommendation:
          "Send documents only when necessary, and cover parts that are not required.",
      },
    ],
  },
  {
    id: "communication",
    title: "Safe communication and reporting",
    description:
      "Plan how you respond to unwanted contact and where you can get help.",
    icon: "MessagesSquare",
    items: [
      {
        id: "communication-1",
        title: "Decide ahead of time how you will respond to unwanted contact",
        explanation:
          "Having a plan makes it easier to avoid reacting in the moment.",
        recommendation:
          "It is reasonable to not reply at all. If you do reply, keep it brief and factual.",
      },
      {
        id: "communication-2",
        title: "Know where to find platform reporting tools",
        explanation:
          "Every major platform has a reporting route, but it is hard to find while you are upset.",
        recommendation:
          "Locate the reporting pages for the platforms you use most, before you need them.",
      },
      {
        id: "communication-3",
        title: "Identify one person you could contact for support",
        explanation:
          "Having one trusted contact makes it easier to reach out when something happens.",
        recommendation:
          "Tell that person what kind of help you would want, and how you would prefer to be contacted.",
      },
    ],
  },
];

export const totalChecklistItems = checklistCategories.reduce(
  (total, category) => total + category.items.length,
  0,
);
