"use client";

import * as React from "react";
import { API_BASE_URL } from "@/lib/api";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";

const MVP_BASE = `${API_BASE_URL}/api`;

interface TelegramStatus {
  connected: boolean;
  mode: "live" | "demo";
  platform: string;
  capabilities: {
    text: boolean;
    forwarded: boolean;
    voice_transcription: boolean;
  };
  config_steps: string[];
  notes: string[];
  message: string;
}

interface TelegramReply {
  ok: boolean;
  mode: "live" | "demo";
  assessment: {
    threat_category: string;
    severity: string;
    response_urgency: string;
    physical_safety_status: string;
    summary: string;
    analysis_mode: string;
    disclaimer: string;
  };
  safety_checklist: { title: string; detail: string }[];
  forwarded_from: string | null;
  case_reference: string | null;
  notes: string[];
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${MVP_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const detail =
      payload && typeof payload === "object" && "detail" in payload
        ? String((payload as { detail: unknown }).detail)
        : "The request could not be completed.";
    throw new Error(detail);
  }
  return payload as T;
}

/** Fictional samples. These are demonstration text only — no real messages. */
const SAMPLE_MESSAGES = [
  {
    label: "Threat to share private photos",
    text: "Someone I met online is threatening to post my photos unless I send them money.",
    language: "en",
  },
  {
    label: "Suspected tracking (Amharic)",
    text: "አንድ ሰው ስልኬን እየተከታተለ ነው ብዬ እገምታለሁ። ቦታዬን የሚያውቅ ይመስላል።",
    language: "am",
  },
  {
    label: "Impersonation account",
    text: "There is a fake account messaging my friends and pretending to be me.",
    language: "en",
  },
] as const;

export function TelegramShieldBot() {
  const [status, setStatus] = React.useState<TelegramStatus | null>(null);
  const [statusError, setStatusError] = React.useState<string | null>(null);
  const [message, setMessage] = React.useState("");
  const [language, setLanguage] = React.useState("en");
  const [reply, setReply] = React.useState<TelegramReply | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const loadStatus = React.useCallback(async () => {
    try {
      const data = await apiFetch<TelegramStatus>("/telegram/status");
      setStatus(data);
      setStatusError(null);
    } catch {
      setStatusError(
        "Could not reach the backend. Start the FastAPI server to see the bot status.",
      );
    }
  }, []);

  React.useEffect(() => {
    void loadStatus();
  }, [loadStatus]);

  async function handleSend(text: string, lang: string): Promise<void> {
    const trimmed = text.trim();
    if (!trimmed) {
      setError("Enter a message or choose a sample.");
      return;
    }
    setBusy(true);
    setError(null);
    setReply(null);
    try {
      const data = await apiFetch<TelegramReply>("/telegram/message", {
        method: "POST",
        body: JSON.stringify({ text: trimmed, language: lang }),
      });
      setReply(data);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not send.");
    } finally {
      setBusy(false);
    }
  }

  const connected = status?.connected ?? false;

  return (
    <div className="space-y-6">
      {/* Honest connection status */}
      <Card>
        <CardContent className="space-y-4 p-6 pt-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Icon name="SendHorizontal" size={18} className="h-4.5 w-4.5 text-brand-700" />
              <h2 className="text-base font-semibold text-ink">
                Telegram ShieldBot
              </h2>
            </div>
            <Badge tone={connected ? "safe" : "caution"}>
              {connected ? "Connected" : "Demo mode — not connected"}
            </Badge>
          </div>

          {statusError ? (
            <Alert tone="caution" title="Backend not reachable">
              {statusError}
            </Alert>
          ) : (
            <p className="text-sm leading-relaxed text-body">
              {status?.message ??
                "Checking the bot connection status…"}
            </p>
          )}

          <div className="grid gap-3 sm:grid-cols-3">
            <Capability
              ok={status?.capabilities.text ?? true}
              label="Text messages"
            />
            <Capability
              ok={status?.capabilities.forwarded ?? true}
              label="Forwarded messages"
            />
            <Capability
              ok={status?.capabilities.voice_transcription ?? false}
              label="Voice transcription"
            />
          </div>

          <div className="rounded-xl border border-line bg-surface-2/60 p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-subtle">
              Configuration
            </p>
            <ol className="mt-2 space-y-1.5 text-sm text-body">
              {(status?.config_steps ?? []).map((step, index) => (
                <li key={step} className="flex gap-2">
                  <span className="text-subtle">{index + 1}.</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <ul className="space-y-1.5 text-xs text-subtle">
            {(
              status?.notes ?? [
                "Connected means a TELEGRAM_BOT_TOKEN is configured on the backend.",
                "Forwarded messages only reveal an origin when Telegram exposes it.",
                "Anonymous forwards carry no origin and are never guessed.",
              ]
            ).map((note) => (
              <li key={note} className="flex gap-2">
                <Icon name="Info" size={14} className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Demo composer */}
        <Card>
          <CardContent className="space-y-4 p-6 pt-6">
            <div className="flex items-center gap-2">
              <Icon name="MessagesSquare" size={18} className="h-4.5 w-4.5 text-brand-700" />
              <h2 className="text-base font-semibold text-ink">
                Demonstration inbox
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-body">
              These are <strong>fictional sample messages</strong> for
              demonstration. They are classified by the same ActionBridge engine
              the web app uses. Nothing you type here is stored.
            </p>

            <div className="flex flex-wrap gap-2">
              {SAMPLE_MESSAGES.map((sample) => (
                <Button
                  key={sample.label}
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setMessage(sample.text);
                    setLanguage(sample.language);
                    void handleSend(sample.text, sample.language);
                  }}
                >
                  <Icon name="Sparkles" size={14} className="h-3.5 w-3.5" />
                  {sample.label}
                </Button>
              ))}
            </div>

            <div className="space-y-2">
              <label
                htmlFor="tg-message"
                className="text-sm font-medium text-ink"
              >
                Message text
              </label>
              <textarea
                id="tg-message"
                value={message}
                rows={3}
                maxLength={5000}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Paste or type a message to classify…"
                className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-brand-400"
              />
              <div className="flex items-center gap-2">
                <label htmlFor="tg-lang" className="text-xs text-subtle">
                  Language
                </label>
                <select
                  id="tg-lang"
                  value={language}
                  onChange={(event) => setLanguage(event.target.value)}
                  className="rounded-lg border border-line bg-surface px-2 py-1 text-sm text-ink"
                >
                  <option value="en">English</option>
                  <option value="am">Amharic (አማርኛ)</option>
                </select>
              </div>
            </div>

            <Button
              onClick={() => void handleSend(message, language)}
              disabled={busy}
              aria-busy={busy}
            >
              <Icon name="SendHorizontal" size={16} className="h-4 w-4" />
              {busy ? "Classifying…" : "Send to ShieldBot"}
            </Button>

            {error ? (
              <Alert tone="caution" title="Something went wrong">
                {error}
              </Alert>
            ) : null}
          </CardContent>
        </Card>

        {/* Reply */}
        <Card>
          <CardContent className="space-y-4 p-6 pt-6">
            <div className="flex items-center gap-2">
              <Icon name="ShieldCheck" size={18} className="h-4.5 w-4.5 text-brand-700" />
              <h2 className="text-base font-semibold text-ink">
                Sanitised reply
              </h2>
            </div>

            {!reply ? (
              <p className="text-sm text-subtle">
                Send a message (or pick a sample) to see the assessment the bot
                would return.
              </p>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  <Badge tone="neutral">
                    Category: {reply.assessment.threat_category.replaceAll("_", " ")}
                  </Badge>
                  <Badge tone="caution">
                    Severity: {reply.assessment.severity}
                  </Badge>
                  <Badge tone="neutral">
                    Urgency: {reply.assessment.response_urgency}
                  </Badge>
                </div>

                <p className="text-sm leading-relaxed text-body">
                  {reply.assessment.summary}
                </p>

                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-subtle">
                    Suggested 3-step checklist
                  </p>
                  <ol className="mt-2 space-y-2">
                    {reply.safety_checklist.map((step, index) => (
                      <li key={step.title} className="flex gap-3">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-semibold text-brand-700">
                          {index + 1}
                        </span>
                        <div>
                          <p className="text-sm font-medium text-ink">
                            {step.title}
                          </p>
                          <p className="text-xs leading-relaxed text-body">
                            {step.detail}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>

                {reply.forwarded_from ? (
                  <Alert tone="note" title="Forward origin">
                    Telegram exposed: {reply.forwarded_from}
                  </Alert>
                ) : null}

                <Alert tone="note" title="Assessment limits">
                  {reply.assessment.disclaimer}
                </Alert>

                <ul className="space-y-1.5 text-xs text-subtle">
                  {reply.notes.map((note) => (
                    <li key={note} className="flex gap-2">
                      <Icon name="Info" size={14} className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Capability({ ok, label }: { ok: boolean; label: string }) {
  return (
    <div className="flex items-center gap-2 rounded-xl border border-line bg-surface p-3">
      <Icon
        name={ok ? "CheckCircle2" : "X"}
        size={16}
        className={ok ? "h-4 w-4 text-safe-600" : "h-4 w-4 text-subtle"}
      />
      <span className="text-sm text-body">{label}</span>
    </div>
  );
}
