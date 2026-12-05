"use client";

import * as React from "react";
import { API_BASE_URL } from "@/lib/api";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import type { ActionBridgeAnalysis } from "@/types";

const MVP_BASE = `${API_BASE_URL}/api`;

interface SavedRecord {
  case_reference: string;
  sha256: string;
  created_at: string;
}

/**
 * Save an ActionBridge assessment as a protected record.
 *
 * Only the *sanitised* assessment (category, severity, generated summary,
 * language) is sent. The person's original description is deliberately never
 * transmitted here, and saving always requires this explicit click — Kelela
 * never saves a record on its own.
 */
export function SaveProtectedRecord({
  analysis,
}: {
  analysis: ActionBridgeAnalysis;
}) {
  const [state, setState] = React.useState<"idle" | "saving" | "saved" | "error">(
    "idle",
  );
  const [saved, setSaved] = React.useState<SavedRecord | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  async function handleSave(): Promise<void> {
    setState("saving");
    setError(null);
    try {
      const response = await fetch(`${MVP_BASE}/incidents`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          threat_category: analysis.category,
          severity: analysis.digital_abuse_severity,
          summary: analysis.explanation,
          language: analysis.language,
        }),
      });
      const payload: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error("The record could not be saved.");
      }
      const record = payload as Record<string, unknown>;
      setSaved({
        case_reference: String(record.case_reference),
        sha256: String(record.sha256),
        created_at: String(record.created_at),
      });
      setState("saved");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save.");
      setState("error");
    }
  }

  if (state === "saved" && saved) {
    return (
      <Alert tone="safe" title={`Saved as ${saved.case_reference}`}>
        <p className="mt-1">
          The sanitised summary was saved and an integrity digest was generated.
          Your original description was not sent or stored. You can verify the
          digest and export a summary from the dashboard.
        </p>
        <p className="mt-2 font-mono text-[11px] break-all">
          SHA-256: {saved.sha256}
        </p>
      </Alert>
    );
  }

  return (
    <div className="space-y-2">
      <Button
        variant="outline"
        onClick={() => void handleSave()}
        disabled={state === "saving"}
        aria-busy={state === "saving"}
      >
        <Icon name="FolderLock" size={16} className="h-4 w-4" />
        {state === "saving"
          ? "Saving protected record…"
          : "Save a protected record"}
      </Button>
      <p className="text-xs text-subtle">
        Saves the sanitised assessment only and generates a SHA-256 integrity
        digest. Your original description is not stored.
      </p>
      {error ? (
        <Alert tone="caution" title="Could not save">
          {error}
        </Alert>
      ) : null}
    </div>
  );
}
