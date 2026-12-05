/**
 * Domain types for Kelela.
 *
 * These interfaces describe the shape of the data the frontend expects.
 * In Phase 1 they are satisfied by local mock data; in later phases they are
 * intended to be satisfied by FastAPI responses with the same shape.
 */

/* ------------------------------------------------------------------ */
/* Shared primitives                                                    */
/* ------------------------------------------------------------------ */

export type ISODateString = string;

export type IncidentCategory =
  | "threats"
  | "image-abuse"
  | "impersonation"
  | "harassment"
  | "doxxing"
  | "coercion"
  | "unclear";

export type IncidentStatus =
  | "new"
  | "open"
  | "in-progress"
  | "monitoring"
  | "resolved"
  | "archived";

/** Cautious, non-alarming priority language. */
export type PriorityLevel = "low" | "moderate" | "elevated";

/* ------------------------------------------------------------------ */
/* Incidents                                                            */
/* ------------------------------------------------------------------ */

export interface TimelineEntry {
  id: string;
  timestamp: ISODateString;
  title: string;
  detail: string;
}

export interface IncidentNote {
  id: string;
  createdAt: ISODateString;
  author: string;
  body: string;
}

export interface Incident {
  id: string;
  reference: string;
  title: string;
  category: IncidentCategory;
  status: IncidentStatus;
  priority: PriorityLevel;
  summary: string;
  description: string;
  platform?: string;
  createdAt: ISODateString;
  updatedAt: ISODateString;
  isSample: true;
  timeline: TimelineEntry[];
  notes: IncidentNote[];
  actionPlan: ActionPlanStep[];
  evidenceIds: string[];
}

export interface ActionPlanStep {
  id: string;
  title: string;
  detail: string;
  completed: boolean;
}

/* ------------------------------------------------------------------ */
/* Evidence vault                                                       */
/* ------------------------------------------------------------------ */

export type EvidenceType =
  | "screenshot"
  | "message-export"
  | "audio"
  | "document"
  | "link"
  | "note"
  | "other";

export type IntegrityStatus = "not-verified";

export interface EvidenceItem {
  id: string;
  name: string;
  type: EvidenceType;
  mimeType: string;
  sizeBytes: number;
  addedAt: ISODateString;
  description: string;
  linkedIncidentId?: string;
  /** Phase 1 is a frontend demonstration: nothing is preserved or verified. */
  integrity: IntegrityStatus;
  /** True for the seeded fictional entries; false for files added this session. */
  isSample: boolean;
}

/* ------------------------------------------------------------------ */
/* Digital safety centre                                                */
/* ------------------------------------------------------------------ */

export type ChecklistCategoryId =
  | "accounts"
  | "passwords"
  | "social"
  | "device"
  | "exposure"
  | "communication";

export interface ChecklistItem {
  id: string;
  title: string;
  explanation: string;
  recommendation: string;
}

export interface ChecklistCategory {
  id: ChecklistCategoryId;
  title: string;
  description: string;
  icon: string;
  items: ChecklistItem[];
}

/* ------------------------------------------------------------------ */
/* Support directory                                                    */
/* ------------------------------------------------------------------ */

export type SupportCategory =
  | "helpline"
  | "counselling"
  | "legal"
  | "shelter"
  | "digital-security"
  | "ngo";

export interface SupportService {
  id: string;
  name: string;
  organisation: string;
  category: SupportCategory;
  location: string;
  description: string;
  contactLabel: string;
  eligibility: string;
  availability: string;
  languages: string[];
  isSample: true;
}

/* ------------------------------------------------------------------ */
/* ActionBridge                                                         */
/* ------------------------------------------------------------------ */

export type SituationId =
  | "threats"
  | "image-threat"
  | "content-shared"
  | "impersonation"
  | "harassment"
  | "unsure";

export interface SituationOption {
  id: SituationId;
  title: string;
  description: string;
  icon: string;
}

export type LanguageCode = "am" | "en" | "mixed" | "other";

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  nativeLabel: string;
}

export interface SafetyQuestion {
  id: string;
  prompt: string;
  context: string;
}

export type SafetyAnswer = "yes" | "no" | "skipped";

/* --- ActionBridge analysis (Phase 3.1, mirrors the backend contract) --- */

/** The nine threat categories the backend can return. */
export type ThreatCategory =
  | "sextortion_or_coercion"
  | "threatened_intimate_image_exposure"
  | "non_consensual_image_sharing"
  | "doxxing_or_private_information_exposure"
  | "impersonation"
  | "online_harassment"
  | "stalking_or_tracking"
  | "account_compromise"
  | "other_or_uncertain";

/** Severity language for a single warning indicator. Never a calibrated score. */
export type RiskLevel = "low" | "moderate" | "high" | "urgent" | "uncertain";

/**
 * How serious the technology-facilitated abuse looks, independent of physical
 * safety. A serious digital threat is not on its own a sign of physical danger.
 */
export type DigitalAbuseSeverity = "low" | "moderate" | "high" | "uncertain";

/**
 * Whether anything explicit points to a risk of physical harm. Kelela only
 * raises this from explicit, relevant information.
 */
export type PhysicalSafetyStatus =
  | "no_indication"
  | "possible_concern"
  | "immediate_danger"
  | "uncertain";

/** Whether pressure, demands, or blackmail are present. */
export type CoercionStatus =
  | "none_detected"
  | "possible_coercion"
  | "active_coercion"
  | "uncertain";

/** How soon the suggested next steps are worth acting on. */
export type ResponseUrgency = "routine" | "prompt" | "urgent";

/** The kind of action a recommendation belongs to. */
export type RecommendationCategory =
  | "immediate_safety"
  | "communication"
  | "evidence_preservation"
  | "account_security"
  | "privacy_protection"
  | "platform_reporting"
  | "human_support"
  | "case_preparation";

/** Stable identifiers for the five response pathways. */
export type PathwayId =
  | "protect_accounts"
  | "organize_incident"
  | "find_support"
  | "report_content"
  | "not_ready";

/**
 * How the assessment was produced.
 * - `full`: safety rules plus a successful AI analysis.
 * - `rule_only`: the AI provider was unavailable; limited, rule-based guidance.
 */
export type AnalysisMode = "full" | "rule_only";

export interface AnalysisIndicator {
  id: string;
  label: string;
  detail: string;
  severity: RiskLevel;
}

export interface AnalysisAction {
  id: string;
  title: string;
  detail: string;
  /** 1 = most urgent. */
  priority: number;
  category: RecommendationCategory;
  /** Why this action is relevant to this situation. */
  reason: string;
  completed?: boolean;
}

/** A larger route the person can choose after reading the assessment. */
export interface ResponsePathway {
  id: PathwayId;
  title: string;
  description: string;
  why_it_may_help: string;
  next_steps: string[];
  relevant_categories: ThreatCategory[];
  /** False when the pathway exists but is not the most relevant here. */
  available: boolean;
}

export interface ActionBridgeAnalysis {
  category: ThreatCategory;
  digital_abuse_severity: DigitalAbuseSeverity;
  physical_safety_status: PhysicalSafetyStatus;
  coercion_status: CoercionStatus;
  response_urgency: ResponseUrgency;
  explanation: string;
  warning_indicators: AnalysisIndicator[];
  risk_reasons: string[];
  recommended_actions: AnalysisAction[];
  human_support_recommended: boolean;
  response_pathways: ResponsePathway[];
  analysis_mode: AnalysisMode;
  language: LanguageCode;
  disclaimer: string;
}

/** Optional structured context sent alongside the description. */
export interface ActionBridgeContextInput {
  situation?: string;
  immediate_danger?: boolean;
  threatened_physical_harm?: boolean;
  demands_made?: boolean;
  content_already_shared?: boolean;
}

export interface ActionBridgeDraft {
  situationId: SituationId | null;
  description: string;
  language: LanguageCode;
  answers: Record<string, SafetyAnswer>;
}

/* ------------------------------------------------------------------ */
/* Navigation                                                           */
/* ------------------------------------------------------------------ */

export interface NavItem {
  href: string;
  label: string;
  description: string;
  icon: string;
}
