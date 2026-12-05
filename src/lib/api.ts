/**
 * Typed client for the Kelela FastAPI backend (Phase 2).
 *
 * This module is an integration *contract* and a small, typed example. It is
 * intentionally not imported by any page yet: Phase 1 components continue to
 * use local mock data. It exists so the frontend can adopt the real API without
 * renegotiating shapes later.
 *
 * Notes for callers
 * -----------------
 * - Authentication is cookie-based. Every request uses `credentials: "include"`
 *   so the browser sends the HttpOnly session cookie. Nothing is stored in
 *   `localStorage`.
 * - State-changing requests (POST/PATCH/DELETE) must echo the readable CSRF
 *   cookie in the `X-CSRF-Token` header (double-submit). This module does that
 *   automatically.
 * - Failures throw {@link ApiError} carrying the backend error envelope.
 */

import type {
  ActionBridgeAnalysis,
  ActionBridgeContextInput,
  AnalysisMode,
  CoercionStatus,
  DigitalAbuseSeverity,
  EvidenceType,
  IncidentCategory,
  IncidentStatus,
  LanguageCode,
  PhysicalSafetyStatus,
  PriorityLevel,
  ResponseUrgency,
  ThreatCategory,
} from "@/types";

/* ------------------------------------------------------------------ */
/* Configuration                                                       */
/* ------------------------------------------------------------------ */

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "https://kelela-backend.onrender.com";
export const API_PREFIX = "/api/v1";

/** Cookie names set by the backend (see backend/app/api/deps.py). */
export const SESSION_COOKIE_NAME = "kelela_session";
export const CSRF_COOKIE_NAME = "kelela_csrf";

/* ------------------------------------------------------------------ */
/* Backend DTOs (mirror the Pydantic schemas)                          */
/* ------------------------------------------------------------------ */

export type ApiRole = "user" | "admin";

/**
 * Backend enum values use snake_case. The frontend domain types in
 * `@/types` use kebab-case; see the mapping tables below.
 */
export type ApiIncidentCategory =
  | "threats"
  | "image_abuse"
  | "impersonation"
  | "harassment"
  | "doxxing"
  | "coercion"
  | "unclear";

export type ApiIncidentStatus =
  | "new"
  | "open"
  | "in_progress"
  | "monitoring"
  | "resolved"
  | "archived";

export type ApiPriority = "low" | "moderate" | "elevated";

export interface ApiUser {
  id: string;
  email: string;
  display_name: string;
  role: ApiRole;
  is_active: boolean;
  created_at: string;
}

export interface ApiIncident {
  id: string;
  user_id: string;
  title: string;
  description: string;
  category: ApiIncidentCategory;
  status: ApiIncidentStatus;
  priority: ApiPriority;
  incident_date: string | null;
  /** Saved ActionBridge snapshot. Null unless imported with explicit consent. */
  assessment_category: ThreatCategory | null;
  digital_abuse_severity: DigitalAbuseSeverity | null;
  physical_safety_status: PhysicalSafetyStatus | null;
  coercion_status: CoercionStatus | null;
  response_urgency: ResponseUrgency | null;
  assessment_mode: AnalysisMode | null;
  created_at: string;
  updated_at: string;
}

export interface ApiIncidentList {
  items: ApiIncident[];
  total: number;
  limit: number;
  offset: number;
}

/* --- Case management DTOs (Phase 4) -------------------------------- */

/** Evidence is registered as metadata only. Original files are never uploaded. */
export type ApiEvidenceType =
  | "screenshot"
  | "message_export"
  | "audio"
  | "document"
  | "link"
  | "note"
  | "other";

export interface ApiTimelineEvent {
  id: string;
  incident_id: string;
  user_id: string;
  title: string;
  description: string;
  /** The date the user believes the event happened. Null means unknown. */
  occurred_at: string | null;
  /** When the entry was recorded. Always present. */
  created_at: string;
  updated_at: string;
}

export interface ApiTimelineEventList {
  items: ApiTimelineEvent[];
  total: number;
}

export interface ApiNote {
  id: string;
  incident_id: string;
  user_id: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export interface ApiNoteList {
  items: ApiNote[];
  total: number;
}

export interface ApiEvidence {
  id: string;
  incident_id: string;
  user_id: string;
  title: string;
  evidence_type: ApiEvidenceType;
  description: string;
  occurred_at: string | null;
  timeline_event_id: string | null;
  original_location: string | null;
  sha256_hash: string | null;
  created_at: string;
  updated_at: string;
}

export interface ApiEvidenceList {
  items: ApiEvidence[];
  total: number;
}

export interface ApiReportAssessment {
  origin: string;
  category: ThreatCategory | null;
  digital_abuse_severity: DigitalAbuseSeverity | null;
  physical_safety_status: PhysicalSafetyStatus | null;
  coercion_status: CoercionStatus | null;
  response_urgency: ResponseUrgency | null;
  mode: AnalysisMode | null;
}

export interface ApiReportTimelineItem {
  id: string;
  title: string;
  description: string;
  occurred_at: string | null;
  /** False when the user did not record a date; the report never invents one. */
  occurred_known: boolean;
  entered_at: string;
}

export interface ApiReportEvidenceItem {
  id: string;
  title: string;
  evidence_type: ApiEvidenceType;
  description: string;
  occurred_at: string | null;
  original_location: string | null;
  sha256_hash: string | null;
}

export interface ApiReportNoteItem {
  id: string;
  content: string;
  created_at: string;
}

export interface ApiCaseReport {
  case_reference: string;
  generated_at: string;
  title: string;
  category: ApiIncidentCategory;
  status: ApiIncidentStatus;
  priority: ApiPriority;
  incident_date: string | null;
  created_at: string;
  updated_at: string;
  assessment: ApiReportAssessment | null;
  description: string;
  timeline: ApiReportTimelineItem[];
  evidence: ApiReportEvidenceItem[];
  notes: ApiReportNoteItem[];
  notes_included: boolean;
  disclaimer: string;
  limitations: string[];
}

export interface ApiHealth {
  status: string;
  app: string;
  environment: string;
  version: string;
  database: string;
}

export interface ApiErrorDetail {
  field: string;
  message: string;
}

export interface ApiErrorEnvelope {
  error: {
    code: string;
    message: string;
    details?: ApiErrorDetail[];
  };
}

/* ------------------------------------------------------------------ */
/* Errors                                                              */
/* ------------------------------------------------------------------ */

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details: ApiErrorDetail[];

  constructor(params: {
    status: number;
    code: string;
    message: string;
    details?: ApiErrorDetail[];
  }) {
    super(params.message);
    this.name = "ApiError";
    this.status = params.status;
    this.code = params.code;
    this.details = params.details ?? [];
  }
}

/* ------------------------------------------------------------------ */
/* Low-level request helper                                            */
/* ------------------------------------------------------------------ */

export type HttpMethod = "GET" | "POST" | "PATCH" | "DELETE";

export interface RequestOptions {
  method?: HttpMethod;
  body?: unknown;
  signal?: AbortSignal;
}

export function readCookie(name: string): string | null {
  if (typeof document === "undefined") {
    return null;
  }
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = document.cookie.match(new RegExp(`(?:^|; )${escaped}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

async function request<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const method = options.method ?? "GET";
  const headers: Record<string, string> = { Accept: "application/json" };

  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  // Double-submit CSRF defence for state-changing requests.
  if (method !== "GET") {
    const csrfToken = readCookie(CSRF_COOKIE_NAME);
    if (csrfToken) {
      headers["X-CSRF-Token"] = csrfToken;
    }
  }

  const response = await fetch(`${API_BASE_URL}${API_PREFIX}${path}`, {
    method,
    headers,
    credentials: "include",
    signal: options.signal,
    body:
      options.body === undefined ? undefined : JSON.stringify(options.body),
  });

  if (response.status === 204) {
    return undefined as unknown as T;
  }

  const payload: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const envelope = payload as ApiErrorEnvelope | null;
    throw new ApiError({
      status: response.status,
      code: envelope?.error?.code ?? "unknown_error",
      message: envelope?.error?.message ?? "The request could not be completed.",
      details: envelope?.error?.details,
    });
  }

  return payload as T;
}

function buildQuery(
  params?: Record<string, string | number | undefined>,
): string {
  if (!params) {
    return "";
  }
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) {
      search.set(key, String(value));
    }
  }
  const query = search.toString();
  return query ? `?${query}` : "";
}

/* ------------------------------------------------------------------ */
/* Endpoint groups                                                     */
/* ------------------------------------------------------------------ */

export interface RegisterInput {
  email: string;
  password: string;
  display_name: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export const authApi = {
  register: (input: RegisterInput): Promise<ApiUser> =>
    request<ApiUser>("/auth/register", { method: "POST", body: input }),
  login: (input: LoginInput): Promise<ApiUser> =>
    request<ApiUser>("/auth/login", { method: "POST", body: input }),
  logout: (): Promise<void> =>
    request<void>("/auth/logout", { method: "POST" }),
  me: (): Promise<ApiUser> => request<ApiUser>("/auth/me"),
};

export const usersApi = {
  me: (): Promise<ApiUser> => request<ApiUser>("/users/me"),
  updateMe: (input: { display_name?: string }): Promise<ApiUser> =>
    request<ApiUser>("/users/me", { method: "PATCH", body: input }),
};

export interface IncidentListParams {
  category?: ApiIncidentCategory;
  status?: ApiIncidentStatus;
  q?: string;
  limit?: number;
  offset?: number;
  [key: string]: string | number | undefined;
}

export interface IncidentCreateInput {
  title: string;
  description?: string;
  category?: ApiIncidentCategory;
  status?: ApiIncidentStatus;
  priority?: ApiPriority;
  incident_date?: string | null;
  /**
   * Optional ActionBridge snapshot. Only set when the user explicitly chose to
   * create a case from an assessment; never sent automatically.
   */
  assessment_category?: ThreatCategory | null;
  digital_abuse_severity?: DigitalAbuseSeverity | null;
  physical_safety_status?: PhysicalSafetyStatus | null;
  coercion_status?: CoercionStatus | null;
  response_urgency?: ResponseUrgency | null;
  assessment_mode?: AnalysisMode | null;
}

export type IncidentUpdateInput = Partial<IncidentCreateInput>;

export const incidentsApi = {
  list: (params?: IncidentListParams): Promise<ApiIncidentList> =>
    request<ApiIncidentList>(`/incidents${buildQuery(params)}`),
  create: (input: IncidentCreateInput): Promise<ApiIncident> =>
    request<ApiIncident>("/incidents", { method: "POST", body: input }),
  get: (incidentId: string): Promise<ApiIncident> =>
    request<ApiIncident>(`/incidents/${incidentId}`),
  update: (
    incidentId: string,
    input: IncidentUpdateInput,
  ): Promise<ApiIncident> =>
    request<ApiIncident>(`/incidents/${incidentId}`, {
      method: "PATCH",
      body: input,
    }),
  remove: (incidentId: string): Promise<void> =>
    request<void>(`/incidents/${incidentId}`, { method: "DELETE" }),
};

export const healthApi = {
  check: (): Promise<ApiHealth> => request<ApiHealth>("/health"),
};

/* ------------------------------------------------------------------ */
/* Case management: timeline, notes, evidence, report (Phase 4)        */
/* ------------------------------------------------------------------ */

export interface TimelineEventInput {
  title: string;
  description?: string;
  /** ISO string, or null to record that the date is unknown. */
  occurred_at?: string | null;
}

export const timelineApi = {
  list: (incidentId: string): Promise<ApiTimelineEventList> =>
    request<ApiTimelineEventList>(`/incidents/${incidentId}/timeline`),
  create: (
    incidentId: string,
    input: TimelineEventInput,
  ): Promise<ApiTimelineEvent> =>
    request<ApiTimelineEvent>(`/incidents/${incidentId}/timeline`, {
      method: "POST",
      body: input,
    }),
  update: (
    incidentId: string,
    eventId: string,
    input: Partial<TimelineEventInput>,
  ): Promise<ApiTimelineEvent> =>
    request<ApiTimelineEvent>(`/incidents/${incidentId}/timeline/${eventId}`, {
      method: "PATCH",
      body: input,
    }),
  remove: (incidentId: string, eventId: string): Promise<void> =>
    request<void>(`/incidents/${incidentId}/timeline/${eventId}`, {
      method: "DELETE",
    }),
};

export interface EvidenceInput {
  title: string;
  evidence_type?: ApiEvidenceType;
  description?: string;
  occurred_at?: string | null;
  timeline_event_id?: string | null;
  original_location?: string | null;
  /** Optional SHA-256 digest computed locally. Never an uploaded file. */
  sha256_hash?: string | null;
}

export const notesApi = {
  list: (incidentId: string): Promise<ApiNoteList> =>
    request<ApiNoteList>(`/incidents/${incidentId}/notes`),
  create: (incidentId: string, content: string): Promise<ApiNote> =>
    request<ApiNote>(`/incidents/${incidentId}/notes`, {
      method: "POST",
      body: { content },
    }),
  update: (
    incidentId: string,
    noteId: string,
    content: string,
  ): Promise<ApiNote> =>
    request<ApiNote>(`/incidents/${incidentId}/notes/${noteId}`, {
      method: "PATCH",
      body: { content },
    }),
  remove: (incidentId: string, noteId: string): Promise<void> =>
    request<void>(`/incidents/${incidentId}/notes/${noteId}`, {
      method: "DELETE",
    }),
};

export const evidenceApi = {
  list: (incidentId: string): Promise<ApiEvidenceList> =>
    request<ApiEvidenceList>(`/incidents/${incidentId}/evidence`),
  create: (incidentId: string, input: EvidenceInput): Promise<ApiEvidence> =>
    request<ApiEvidence>(`/incidents/${incidentId}/evidence`, {
      method: "POST",
      body: input,
    }),
  update: (
    incidentId: string,
    evidenceId: string,
    input: Partial<EvidenceInput>,
  ): Promise<ApiEvidence> =>
    request<ApiEvidence>(`/incidents/${incidentId}/evidence/${evidenceId}`, {
      method: "PATCH",
      body: input,
    }),
  remove: (incidentId: string, evidenceId: string): Promise<void> =>
    request<void>(`/incidents/${incidentId}/evidence/${evidenceId}`, {
      method: "DELETE",
    }),
};

export const reportsApi = {
  /**
   * Build a report preview. Nothing is persisted or shared. Notes are included
   * only when `includeNotes` is true.
   */
  preview: (incidentId: string, includeNotes: boolean): Promise<ApiCaseReport> =>
    request<ApiCaseReport>(`/incidents/${incidentId}/report`, {
      method: "POST",
      body: { include_notes: includeNotes },
    }),
  /**
   * Build the report for export and record a non-sensitive audit event.
   * Export never shares the report; delivery is always a separate user action.
   */
  export: (incidentId: string, includeNotes: boolean): Promise<ApiCaseReport> =>
    request<ApiCaseReport>(`/incidents/${incidentId}/report/export`, {
      method: "POST",
      body: { include_notes: includeNotes },
    }),
};

/* ------------------------------------------------------------------ */
/* ActionBridge analysis (Phase 3)                                     */
/* ------------------------------------------------------------------ */

export interface ActionBridgeAnalyzeInput {
  description: string;
  language: LanguageCode;
  context?: ActionBridgeContextInput;
}

export const actionbridgeApi = {
  /**
   * Analyse a described concern. This endpoint is deliberately unauthenticated,
   * so no account or session is required to ask for help.
   *
   * The description is sent once for analysis and is not stored by the backend.
   * Pass an `AbortSignal` to cancel the request (for example on unmount).
   */
  analyze: (
    input: ActionBridgeAnalyzeInput,
    options: { signal?: AbortSignal } = {},
  ): Promise<ActionBridgeAnalysis> =>
    request<ActionBridgeAnalysis>("/actionbridge/analyze", {
      method: "POST",
      body: input,
      signal: options.signal,
    }),
};

/* ------------------------------------------------------------------ */
/* Enum mappings: frontend domain <-> backend API                      */
/* ------------------------------------------------------------------ */

export const CATEGORY_TO_API: Record<IncidentCategory, ApiIncidentCategory> = {
  threats: "threats",
  "image-abuse": "image_abuse",
  impersonation: "impersonation",
  harassment: "harassment",
  doxxing: "doxxing",
  coercion: "coercion",
  unclear: "unclear",
};

export const STATUS_TO_API: Record<IncidentStatus, ApiIncidentStatus> = {
  new: "new",
  open: "open",
  "in-progress": "in_progress",
  monitoring: "monitoring",
  resolved: "resolved",
  archived: "archived",
};

export const PRIORITY_TO_API: Record<PriorityLevel, ApiPriority> = {
  low: "low",
  moderate: "moderate",
  elevated: "elevated",
};

/**
 * Maps the frontend evidence type to the backend enum. The register is
 * metadata only; this only labels what the user keeps separately.
 */
export const EVIDENCE_TYPE_TO_API: Record<EvidenceType, ApiEvidenceType> = {
  screenshot: "screenshot",
  "message-export": "message_export",
  audio: "audio",
  document: "document",
  link: "link",
  note: "note",
  other: "other",
};

/**
 * Maps an ActionBridge threat category onto the closest incident category for a
 * new case. This is a convenience default the user can change, never a
 * classification presented as fact.
 */
export const THREAT_TO_INCIDENT_CATEGORY: Record<
  ThreatCategory,
  IncidentCategory
> = {
  sextortion_or_coercion: "coercion",
  threatened_intimate_image_exposure: "image-abuse",
  non_consensual_image_sharing: "image-abuse",
  doxxing_or_private_information_exposure: "doxxing",
  impersonation: "impersonation",
  online_harassment: "harassment",
  stalking_or_tracking: "harassment",
  account_compromise: "threats",
  other_or_uncertain: "unclear",
};

export function categoryFromApi(value: ApiIncidentCategory): IncidentCategory {
  const entry = Object.entries(CATEGORY_TO_API).find(
    ([, apiValue]) => apiValue === value,
  );
  if (!entry) {
    throw new ApiError({
      status: 0,
      code: "unknown_enum",
      message: `Unknown incident category: ${value}`,
    });
  }
  return entry[0] as IncidentCategory;
}

export function statusFromApi(value: ApiIncidentStatus): IncidentStatus {
  const entry = Object.entries(STATUS_TO_API).find(
    ([, apiValue]) => apiValue === value,
  );
  if (!entry) {
    throw new ApiError({
      status: 0,
      code: "unknown_enum",
      message: `Unknown incident status: ${value}`,
    });
  }
  return entry[0] as IncidentStatus;
}

export function priorityFromApi(value: ApiPriority): PriorityLevel {
  const entry = Object.entries(PRIORITY_TO_API).find(
    ([, apiValue]) => apiValue === value,
  );
  if (!entry) {
    throw new ApiError({
      status: 0,
      code: "unknown_enum",
      message: `Unknown incident priority: ${value}`,
    });
  }
  return entry[0] as PriorityLevel;
}

export function evidenceTypeFromApi(value: ApiEvidenceType): EvidenceType {
  const entry = Object.entries(EVIDENCE_TYPE_TO_API).find(
    ([, apiValue]) => apiValue === value,
  );
  if (!entry) {
    throw new ApiError({
      status: 0,
      code: "unknown_enum",
      message: `Unknown evidence type: ${value}`,
    });
  }
  return entry[0] as EvidenceType;
}
