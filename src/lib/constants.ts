import type {
  CoercionStatus,
  DigitalAbuseSeverity,
  EvidenceType,
  IncidentCategory,
  IncidentStatus,
  NavItem,
  PathwayId,
  PhysicalSafetyStatus,
  PriorityLevel,
  RecommendationCategory,
  ResponseUrgency,
  RiskLevel,
  SupportCategory,
  ThreatCategory,
} from "@/types";

export const APP_NAME = "Kelela";
export const APP_NAME_AM = "ከለላ";
export const APP_TAGLINE =
  "Understand what is happening. Know what you can do. Keep control of your choices.";

/** Sample workspace label used everywhere in Phase 1 instead of real auth. */
export const DEMO_WORKSPACE_LABEL = "Demo workspace";
export const DEMO_USER_NAME = "Demo user";

export const NAV_ITEMS: NavItem[] = [
  {
    href: "/dashboard",
    label: "Dashboard",
    description: "Your starting point",
    icon: "LayoutDashboard",
  },
  {
    href: "/actionbridge",
    label: "ActionBridge",
    description: "Understand a situation and plan a response",
    icon: "Route",
  },
  {
    href: "/incidents",
    label: "Incidents",
    description: "Organise incident records",
    icon: "FolderLock",
  },
  {
    href: "/evidence",
    label: "Evidence Vault",
    description: "Organise supporting records",
    icon: "Archive",
  },
  {
    href: "/image-dna",
    label: "Image DNA",
    description: "Fingerprint an image without uploading it",
    icon: "Image",
  },
  {
    href: "/telegram",
    label: "Telegram ShieldBot",
    description: "Classify a message from a chat you already use",
    icon: "SendHorizontal",
  },
  {
    href: "/safety-center",
    label: "Safety Centre",
    description: "Preventive digital safety checklist",
    icon: "ShieldCheck",
  },
  {
    href: "/support",
    label: "Support Network",
    description: "Sample support directory",
    icon: "HeartHandshake",
  },
  {
    href: "/settings",
    label: "Settings",
    description: "Preferences and privacy",
    icon: "Settings",
  },
];

export const INCIDENT_CATEGORY_LABELS: Record<IncidentCategory, string> = {
  threats: "Threats or intimidation",
  "image-abuse": "Private image or information abuse",
  impersonation: "Impersonation",
  harassment: "Harassment or stalking",
  doxxing: "Doxxing / exposure of personal information",
  coercion: "Coercion or extortion",
  unclear: "Not yet categorised",
};

export const INCIDENT_STATUS_LABELS: Record<IncidentStatus, string> = {
  new: "New",
  open: "Open",
  "in-progress": "In progress",
  monitoring: "Monitoring",
  resolved: "Resolved",
  archived: "Archived",
};

export const EVIDENCE_TYPE_LABELS: Record<EvidenceType, string> = {
  screenshot: "Screenshot",
  "message-export": "Message export",
  audio: "Audio recording",
  document: "Document",
  link: "Link or URL",
  note: "Written note",
  other: "Other",
};

export const PRIORITY_LABELS: Record<PriorityLevel, string> = {
  low: "Lower concern",
  moderate: "Moderate concern",
  elevated: "Elevated concern",
};

/* --- ActionBridge analysis labels (Phase 3) --- */

export const THREAT_CATEGORY_LABELS: Record<ThreatCategory, string> = {
  sextortion_or_coercion: "Sextortion or coercion",
  threatened_intimate_image_exposure: "Threatened intimate image exposure",
  non_consensual_image_sharing: "Non-consensual image sharing",
  doxxing_or_private_information_exposure: "Exposure of private information",
  impersonation: "Impersonation",
  online_harassment: "Online harassment",
  stalking_or_tracking: "Stalking or tracking",
  account_compromise: "Account compromise",
  other_or_uncertain: "Not yet categorised",
};

/** Severity label for a single warning indicator. */
export const RISK_LEVEL_LABELS: Record<RiskLevel, string> = {
  low: "Lower concern",
  moderate: "Moderate concern",
  high: "High concern",
  urgent: "Serious concern",
  uncertain: "Not enough information",
};

export const DIGITAL_ABUSE_LABELS: Record<DigitalAbuseSeverity, string> = {
  low: "Lower concern",
  moderate: "Moderate concern",
  high: "High concern",
  uncertain: "Not enough information",
};

export const DIGITAL_ABUSE_DESCRIPTIONS: Record<DigitalAbuseSeverity, string> = {
  low: "Nothing in what you described suggests serious digital abuse right now. You still know your situation best, so trust your own judgement.",
  moderate:
    "Some warning signs of digital abuse were noticed. The guidance below is worth reading at your own pace.",
  high: "Serious warning signs of digital abuse were noticed. This is about what is happening online — it is not a judgement that you are in physical danger.",
  uncertain:
    "There was not enough detail to judge how serious this looks online. That is not the same as reassurance.",
};

export const PHYSICAL_SAFETY_LABELS: Record<PhysicalSafetyStatus, string> = {
  no_indication: "No physical danger indicated",
  possible_concern: "A possible physical-safety concern",
  immediate_danger: "Possible immediate danger",
  uncertain: "Not enough information",
};

export const PHYSICAL_SAFETY_DESCRIPTIONS: Record<
  PhysicalSafetyStatus,
  string
> = {
  no_indication:
    "Nothing in what you described pointed to a risk of physical harm. Kelela does not treat a digital threat as a physical one.",
  possible_concern:
    "Something suggested a possible risk of physical harm. This is taken seriously, but it is not the same as confirmed immediate danger.",
  immediate_danger:
    "Something in your description may point to immediate physical danger. Your physical safety comes first.",
  uncertain:
    "There was not enough detail to judge your physical safety. That is not the same as reassurance.",
};

export const COERCION_LABELS: Record<CoercionStatus, string> = {
  none_detected: "No coercion indicated",
  possible_coercion: "Possible pressure or coercion",
  active_coercion: "Active coercion or blackmail",
  uncertain: "Not enough information",
};

export const COERCION_DESCRIPTIONS: Record<CoercionStatus, string> = {
  none_detected: "No pressure, demands, or blackmail were described.",
  possible_coercion:
    "There are signs that pressure may be being applied. Meeting demands does not reliably stop it.",
  active_coercion:
    "Demands, pressure, or blackmail appear to be present. You are not obliged to comply with any of it.",
  uncertain:
    "There was not enough detail to judge whether pressure is being applied.",
};

export const RESPONSE_URGENCY_LABELS: Record<ResponseUrgency, string> = {
  routine: "No time pressure",
  prompt: "Worth addressing soon",
  urgent: "Urgent",
};

export const RESPONSE_URGENCY_DESCRIPTIONS: Record<ResponseUrgency, string> = {
  routine: "Nothing suggests you need to act quickly. Take this at your own pace.",
  prompt:
    "These steps are worth considering soon. They are not a sign of immediate physical danger.",
  urgent:
    "Because a physical-safety concern was indicated, some steps are worth acting on now.",
};

export const RECOMMENDATION_CATEGORY_LABELS: Record<
  RecommendationCategory,
  string
> = {
  immediate_safety: "Immediate safety",
  communication: "Communication",
  evidence_preservation: "Evidence preservation",
  account_security: "Account security",
  privacy_protection: "Privacy protection",
  platform_reporting: "Platform reporting",
  human_support: "Human support",
  case_preparation: "Case preparation",
};

/** Icon name (see the icon registry) for each response pathway card. */
export const PATHWAY_ICONS: Record<PathwayId, string> = {
  protect_accounts: "ShieldCheck",
  organize_incident: "FolderLock",
  find_support: "HeartHandshake",
  report_content: "Flag",
  not_ready: "Clock",
};

export const SUPPORT_CATEGORY_LABELS: Record<SupportCategory, string> = {
  helpline: "Helpline",
  counselling: "Counselling",
  legal: "Legal guidance",
  shelter: "Shelter and safety",
  "digital-security": "Digital security",
  ngo: "Community organisation",
};

export const PRIVACY_PRINCIPLES = [
  {
    title: "Your choice comes first",
    detail:
      "Kelela suggests options. You decide what to explore, record, or share.",
  },
  {
    title: "No intimate image is required",
    detail:
      "You can request guidance about an image-related incident without uploading any image.",
  },
  {
    title: "You control your information",
    detail:
      "You decide what to describe and whether to preserve or export anything at all.",
  },
  {
    title: "Guidance is not legal advice",
    detail:
      "Kelela offers information and a suggested pathway. It does not replace a lawyer, counsellor, or emergency service.",
  },
];

export const NOT_EMERGENCY_DISCLAIMER =
  "Kelela is not an emergency response service. If you or someone else is in immediate danger, contact local emergency services or a trusted person nearby.";

export const DEMO_DATA_NOTICE =
  "All incidents, services, and records shown here are fictional sample data created for demonstration. They do not describe real people or real cases.";
