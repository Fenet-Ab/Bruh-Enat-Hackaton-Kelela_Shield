"use client";

import * as React from "react";
import Link from "next/link";
import { API_BASE_URL } from "@/lib/api";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";

const MVP_BASE = `${API_BASE_URL}/api`;

interface ProtectedHash {
  id: string;
  case_reference: string;
  phash: string;
  label: string | null;
  created_at: string;
}

interface IncidentRecord {
  id: string;
  case_reference: string;
  threat_category: string;
  severity: string;
  summary: string;
  language: string | null;
  sha256: string;
  created_at: string;
}

interface TelegramStatus {
  connected: boolean;
  mode: "live" | "demo";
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

function downloadText(filename: string, body: string): void {
  const blob = new Blob([body], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

function buildReport(record: IncidentRecord): string {
  return [
    "Kelela — incident record summary",
    "--------------------------------",
    `Case reference: ${record.case_reference}`,
    `Recorded (UTC): ${record.created_at}`,
    `Threat category: ${record.threat_category}`,
    `Severity: ${record.severity}`,
    `Language: ${record.language ?? "unspecified"}`,
    "",
    "Sanitised summary:",
    record.summary,
    "",
    `SHA-256 integrity digest: ${record.sha256}`,
    "",
    "Note: the digest supports checking for accidental change. It is not a",
    "court-certified record and does not make storage tamper-proof.",
    "This summary was generated locally by you and not sent anywhere.",
    "",
  ].join("\n");
}

export function MvpOverview() {
  const [hashes, setHashes] = React.useState<ProtectedHash[]>([]);
  const [incidents, setIncidents] = React.useState<IncidentRecord[]>([]);
  const [telegram, setTelegram] = React.useState<TelegramStatus | null>(null);
  const [reachable, setReachable] = React.useState<boolean | null>(null);
  const [verified, setVerified] = React.useState<Record<string, boolean>>({});

  const load = React.useCallback(async () => {
    try {
      const [hashRes, incidentRes, telegramRes] = await Promise.all([
        apiFetch<{ items: ProtectedHash[] }>("/hashes"),
        apiFetch<{ items: IncidentRecord[] }>("/incidents"),
        apiFetch<TelegramStatus>("/telegram/status"),
      ]);
      setHashes(hashRes.items);
      setIncidents(incidentRes.items);
      setTelegram(telegramRes);
      setReachable(true);
    } catch {
      setReachable(false);
    }
  }, []);

  React.useEffect(() => {
    void load();
  }, [load]);

  async function verify(id: string): Promise<void> {
    try {
      const result = await apiFetch<{ matches: boolean }>(
        `/incidents/${id}/verify`,
        { method: "POST" },
      );
      setVerified((prev) => ({ ...prev, [id]: result.matches }));
    } catch {
      setVerified((prev) => ({ ...prev, [id]: false }));
    }
  }

  const severityCounts = React.useMemo(() => {
    const counts: Record<string, number> = {};
    for (const incident of incidents) {
      counts[incident.severity] = (counts[incident.severity] ?? 0) + 1;
    }
    return counts;
  }, [incidents]);

  const severityOrder = ["urgent", "high", "moderate", "low", "uncertain"];
  const maxSeverity = Math.max(1, ...Object.values(severityCounts));

  return (
    <section aria-labelledby="live-overview" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="live-overview"
            className="text-xl font-semibold tracking-tight text-ink"
          >
            Your protected records
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-body">
            Live data from the Kelela API: image fingerprints you registered and
            incident records you chose to save.
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={() => void load()}>
          <Icon name="RefreshCw" size={14} className="h-3.5 w-3.5" />
          Refresh
        </Button>
      </div>

      {reachable === false ? (
        <Alert tone="caution" title="Backend not reachable">
          Start the FastAPI server to load your protected records. Sections below
          use fictional samples until then.
        </Alert>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon="Image"
          label="Protected image hashes"
          value={hashes.length}
          href="/image-dna"
        />
        <StatCard
          icon="FolderLock"
          label="Incident records"
          value={incidents.length}
          href="/incidents"
        />
        <StatCard
          icon="SendHorizontal"
          label="Telegram ShieldBot"
          value={
            telegram
              ? telegram.connected
                ? "Connected"
                : "Demo mode"
              : reachable === false
                ? "—"
                : "…"
          }
          href="/telegram"
        />
        <StatCard
          icon="ShieldCheck"
          label="Highest severity"
          value={
            incidents.some((item) => item.severity === "urgent")
              ? "Urgent"
              : incidents.some((item) => item.severity === "high")
                ? "High"
                : incidents.length
                  ? "Moderate / low"
                  : "None"
          }
          href="/incidents"
        />
      </div>

      {incidents.length > 0 ? (
        <Card>
          <CardContent className="space-y-4 p-6 pt-6">
            <h3 className="text-sm font-semibold text-ink">
              Threat severity distribution
            </h3>
            <ul className="space-y-2">
              {severityOrder
                .filter((level) => severityCounts[level])
                .map((level) => (
                  <li key={level} className="flex items-center gap-3">
                    <span className="w-20 text-xs capitalize text-subtle">
                      {level}
                    </span>
                    <span
                      className="h-2.5 rounded-full bg-brand-500"
                      style={{
                        width: `${(severityCounts[level] / maxSeverity) * 100}%`,
                        minWidth: "1.5rem",
                      }}
                      aria-hidden="true"
                    />
                    <span className="text-xs text-body">
                      {severityCounts[level]}
                    </span>
                  </li>
                ))}
            </ul>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardContent className="space-y-4 p-6 pt-6">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-ink">
              Saved incident records
            </h3>
            <Badge tone="neutral">{incidents.length}</Badge>
          </div>

          {incidents.length === 0 ? (
            <p className="text-sm text-subtle">
              No records saved yet. You can create one from ActionBridge, or from
              the{" "}
              <Link
                href="/image-dna"
                className="font-medium text-brand-700 hover:text-brand-800"
              >
                Image DNA
              </Link>{" "}
              tool. Kelela never saves a record without your decision.
            </p>
          ) : (
            <ul className="divide-y divide-line">
              {incidents.map((record) => (
                <li key={record.id} className="space-y-2 py-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-medium text-ink">
                      {record.case_reference}
                    </span>
                    <Badge tone="caution">{record.severity}</Badge>
                    <span className="text-xs text-subtle">
                      {record.threat_category.replaceAll("_", " ")}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-body">
                    {record.summary}
                  </p>
                  <p className="text-xs text-subtle">
                    {new Date(record.created_at).toLocaleString()}
                  </p>
                  <p className="font-mono text-[11px] break-all text-subtle">
                    SHA-256: {record.sha256}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => void verify(record.id)}
                    >
                      <Icon name="BadgeCheck" size={14} className="h-3.5 w-3.5" />
                      Verify digest
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        downloadText(
                          `${record.case_reference}-summary.txt`,
                          buildReport(record),
                        )
                      }
                    >
                      <Icon name="Download" size={14} className="h-3.5 w-3.5" />
                      Export summary (.txt)
                    </Button>
                    {record.id in verified ? (
                      <Badge tone={verified[record.id] ? "safe" : "caution"}>
                        {verified[record.id]
                          ? "Digest matches"
                          : "Digest mismatch"}
                      </Badge>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </section>
  );
}

function StatCard({
  icon,
  label,
  value,
  href,
}: {
  icon: string;
  label: string;
  value: string | number;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="group flex flex-col rounded-2xl border border-line bg-surface p-5 shadow-soft transition-colors hover:border-brand-300"
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
        <Icon name={icon} size={18} className="h-[18px] w-[18px]" />
      </span>
      <p className="mt-4 text-2xl font-semibold tracking-tight text-ink">
        {value}
      </p>
      <p className="mt-1 text-sm text-body">{label}</p>
      <span className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-brand-700">
        Open
        <Icon name="ArrowRight" size={12} className="h-3 w-3" />
      </span>
    </Link>
  );
}
