import type { SupportService } from "@/types";

/**
 * Clearly fictional sample directory entries.
 *
 * No real organisation names, phone numbers, addresses, or availability are
 * represented here. Real support contacts must be independently verified
 * before any launch.
 */
export const sampleSupportServices: SupportService[] = [
  {
    id: "sup-sample-01",
    name: "Sample 24-hour support line",
    organisation: "Example Support Collective (sample entry)",
    category: "helpline",
    location: "Nationwide (sample)",
    description:
      "A placeholder entry for a general listening and referral line. In a real directory this would describe what the line can and cannot help with.",
    contactLabel: "Contact details to be verified",
    eligibility: "Open to anyone (sample)",
    availability: "Sample: stated as 24 hours",
    languages: ["Amharic (sample)", "English (sample)"],
    isSample: true,
  },
  {
    id: "sup-sample-02",
    name: "Sample counselling service",
    organisation: "Example Women's Centre (sample entry)",
    category: "counselling",
    location: "Sample region — urban centre",
    description:
      "A placeholder entry for short-term counselling and emotional support. Real entries would note waiting times and referral requirements.",
    contactLabel: "Contact details to be verified",
    eligibility: "Adults (sample)",
    availability: "Sample: weekday appointments",
    languages: ["Amharic (sample)"],
    isSample: true,
  },
  {
    id: "sup-sample-03",
    name: "Sample legal information clinic",
    organisation: "Example Legal Aid Network (sample entry)",
    category: "legal",
    location: "Sample region — city centre",
    description:
      "A placeholder entry for basic legal information sessions. This is not a substitute for a qualified lawyer.",
    contactLabel: "Contact details to be verified",
    eligibility: "Income-based eligibility (sample)",
    availability: "Sample: limited weekly slots",
    languages: ["Amharic (sample)", "English (sample)"],
    isSample: true,
  },
  {
    id: "sup-sample-04",
    name: "Sample safe accommodation referral",
    organisation: "Example Shelter Network (sample entry)",
    category: "shelter",
    location: "Sample region",
    description:
      "A placeholder entry describing a referral pathway to temporary safe accommodation. Availability is never guaranteed.",
    contactLabel: "Contact details to be verified",
    eligibility: "Referral required (sample)",
    availability: "Sample: depends on capacity",
    languages: ["Amharic (sample)"],
    isSample: true,
  },
  {
    id: "sup-sample-05",
    name: "Sample digital security helpline",
    organisation: "Example Digital Rights Group (sample entry)",
    category: "digital-security",
    location: "Remote / national (sample)",
    description:
      "A placeholder entry for help with account security, device safety, and platform reporting questions.",
    contactLabel: "Contact details to be verified",
    eligibility: "Open to anyone (sample)",
    availability: "Sample: weekday hours",
    languages: ["English (sample)"],
    isSample: true,
  },
  {
    id: "sup-sample-06",
    name: "Sample community outreach group",
    organisation: "Example Community Network (sample entry)",
    category: "ngo",
    location: "Sample region — multiple sites",
    description:
      "A placeholder entry for local community outreach, awareness sessions, and peer support groups.",
    contactLabel: "Contact details to be verified",
    eligibility: "Open to community members (sample)",
    availability: "Sample: varies by site",
    languages: ["Amharic (sample)", "English (sample)"],
    isSample: true,
  },
];
