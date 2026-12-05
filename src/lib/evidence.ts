import type { EvidenceType } from "@/types";

/** Guidance shown in the upload area. Kept in one place so it stays consistent. */
export const MAX_EVIDENCE_BYTES = 25 * 1024 * 1024;

export const EVIDENCE_TYPE_GUIDANCE = [
  "Screenshots (PNG, JPEG, WebP)",
  "Message exports and text files",
  "PDF documents",
  "Audio recordings (MP3, M4A, WAV)",
];

const ALLOWED_MIME_PREFIXES = ["image/", "audio/", "text/"];

const ALLOWED_MIME_EXACT = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

export function isAllowedMimeType(mimeType: string) {
  return (
    ALLOWED_MIME_PREFIXES.some((prefix) => mimeType.startsWith(prefix)) ||
    ALLOWED_MIME_EXACT.includes(mimeType)
  );
}

export function inferEvidenceType(mimeType: string): EvidenceType {
  if (mimeType.startsWith("image/")) return "screenshot";
  if (mimeType.startsWith("audio/")) return "audio";
  if (mimeType.startsWith("text/")) return "note";
  return "document";
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export type FileValidation =
  | { ok: true }
  | { ok: false; reason: string };

export function validateEvidenceFile(file: File): FileValidation {
  if (file.size === 0) {
    return { ok: false, reason: "That file appears to be empty." };
  }
  if (file.size > MAX_EVIDENCE_BYTES) {
    return {
      ok: false,
      reason: `That file is larger than the ${formatBytes(MAX_EVIDENCE_BYTES)} demonstration limit.`,
    };
  }
  if (file.type && !isAllowedMimeType(file.type)) {
    return {
      ok: false,
      reason:
        "That file type is not part of the demonstration list. Use an image, text, PDF, or audio file.",
    };
  }
  return { ok: true };
}
