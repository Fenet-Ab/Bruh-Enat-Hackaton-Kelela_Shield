/**
 * Small helpers shared by the case-management screens.
 */

import { ApiError } from "@/lib/api";

/** Build a short, human-readable reference from a case id. */
export function caseReference(id: string): string {
  return `KC-${id.slice(0, 8).toUpperCase()}`;
}

/**
 * Format an ISO timestamp for an <input type="date"> value (YYYY-MM-DD).
 * Returns "" when the value is missing or unparseable.
 */
export function toDateInputValue(value: string | null | undefined): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Convert a date-input value to an ISO string, or null when empty.
 * A date-only value is treated as local midnight.
 */
export function fromDateInputValue(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const date = new Date(trimmed);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
}

/** Validate a SHA-256 hex digest. Returns true for exactly 64 hex characters. */
export function isSha256(value: string): boolean {
  return /^[a-fA-F0-9]{64}$/.test(value.trim());
}

/** True when the failure was an expired or missing session. */
export function isSessionExpired(cause: unknown): boolean {
  return cause instanceof ApiError && cause.status === 401;
}

/** True when the resource was not found (or belongs to someone else). */
export function isNotFound(cause: unknown): boolean {
  return cause instanceof ApiError && cause.status === 404;
}

/** First validation message from the backend, if any. Never echoes values. */
export function firstValidationMessage(cause: unknown): string | null {
  if (cause instanceof ApiError) {
    return cause.details[0]?.message ?? null;
  }
  return null;
}
