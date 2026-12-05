"use client";

import * as React from "react";
import { API_BASE_URL } from "@/lib/api";
import {
  HASH_BITS,
  computePerceptualHash,
  hammingDistance,
  isPerceptualHash,
  makeLocalReference,
  similarityPercent,
} from "@/lib/phash";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";

const MVP_BASE = `${API_BASE_URL}/api`;

interface ApiProtectedHash {
  id: string;
  case_reference: string;
  phash: string;
  label: string | null;
  created_at: string;
}

interface CompareMatch {
  id: string;
  case_reference: string;
  label: string | null;
  phash: string;
  distance: number;
  similarity_percent: number;
}

interface CompareResponse {
  threshold: number;
  compared: number;
  matches: CompareMatch[];
  note: string;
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

export function ImageDnaTool() {
  const [primaryUrl, setPrimaryUrl] = React.useState<string | null>(null);
  const [primaryHash, setPrimaryHash] = React.useState<string | null>(null);
  const [primaryName, setPrimaryName] = React.useState<string | null>(null);
  const [label, setLabel] = React.useState("");
  const [secondUrl, setSecondUrl] = React.useState<string | null>(null);
  const [secondHash, setSecondHash] = React.useState<string | null>(null);
  const [hashing, setHashing] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [registered, setRegistered] = React.useState<ApiProtectedHash[]>([]);
  const [savedCase, setSavedCase] = React.useState<string | null>(null);
  const [threshold, setThreshold] = React.useState(10);

  const primaryUrlRef = React.useRef<string | null>(null);
  const secondUrlRef = React.useRef<string | null>(null);

  const revoke = React.useCallback((url: string | null) => {
    if (url) URL.revokeObjectURL(url);
  }, []);

  // Clear temporary object URLs and local image state when leaving the tool.
  React.useEffect(() => {
    return () => {
      revoke(primaryUrlRef.current);
      revoke(secondUrlRef.current);
    };
  }, [revoke]);

  const refreshRegistered = React.useCallback(async () => {
    try {
      const data = await apiFetch<{ items: ApiProtectedHash[] }>("/hashes");
      setRegistered(data.items);
    } catch {
      /* The list is a convenience; failures here are non-fatal. */
    }
  }, []);

  React.useEffect(() => {
    void refreshRegistered();
  }, [refreshRegistered]);

  async function handlePickImage(
    file: File,
    which: "primary" | "second",
  ): Promise<void> {
    setError(null);
    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file.");
      return;
    }
    const url = URL.createObjectURL(file);
    setHashing(true);
    try {
      const hash = await computePerceptualHash(file);
      if (which === "primary") {
        revoke(primaryUrlRef.current);
        primaryUrlRef.current = url;
        setPrimaryUrl(url);
        setPrimaryHash(hash);
        setPrimaryName(file.name);
        setSavedCase(null);
      } else {
        revoke(secondUrlRef.current);
        secondUrlRef.current = url;
        setSecondUrl(url);
        setSecondHash(hash);
      }
    } catch {
      revoke(url);
      setError("Kelela could not read that image. Try a different file.");
    } finally {
      setHashing(false);
    }
  }

  async function handleRegister(): Promise<void> {
    if (!primaryHash) return;
    setSaving(true);
    setError(null);
    try {
      const created = await apiFetch<ApiProtectedHash>("/hashes", {
        method: "POST",
        body: JSON.stringify({
          phash: primaryHash,
          label: label.trim() ? label.trim() : null,
        }),
      });
      setSavedCase(created.case_reference);
      setLabel("");
      await refreshRegistered();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not register.");
    } finally {
      setSaving(false);
    }
  }

  function handleClear(): void {
    revoke(primaryUrlRef.current);
    revoke(secondUrlRef.current);
    primaryUrlRef.current = null;
    secondUrlRef.current = null;
    setPrimaryUrl(null);
    setPrimaryHash(null);
    setPrimaryName(null);
    setLabel("");
    setSecondUrl(null);
    setSecondHash(null);
    setSavedCase(null);
    setError(null);
  }

  const serverPayload = {
    phash: primaryHash ?? "<16-char hash>",
    label: label.trim() ? label.trim() : null,
  };

  const matches = React.useMemo(() => {
    if (!primaryHash || !secondHash) return null;
    const distance = hammingDistance(primaryHash, secondHash);
    return { distance, similar: distance <= threshold };
  }, [primaryHash, secondHash, threshold]);

  return (
    <div className="space-y-6">
      <Alert tone="info" title="Your image never leaves this device">
        Kelela converts the image to a 64-bit perceptual hash locally in your
        browser, then discards the image. Only the 16-character hash is ever
        sent to the server. No image bytes are uploaded, stored, or logged.
      </Alert>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Primary image */}
        <Card>
          <CardContent className="space-y-4 p-6 pt-6">
            <div className="flex items-center gap-2">
              <Icon name="Image" size={18} className="h-4.5 w-4.5 text-brand-700" />
              <h2 className="text-base font-semibold text-ink">Your image</h2>
            </div>

            <Field label="Choose an image (processed locally)" htmlFor="primary-image">
              <Input
                id="primary-image"
                type="file"
                accept="image/*"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void handlePickImage(file, "primary");
                }}
              />
            </Field>

            {primaryUrl ? (
              <div className="overflow-hidden rounded-xl border border-line bg-surface-2/60">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={primaryUrl}
                  alt={`Local preview of ${primaryName ?? "the selected image"}`}
                  className="mx-auto max-h-56 w-auto object-contain"
                />
              </div>
            ) : (
              <p className="text-sm text-subtle">
                No image selected yet. Nothing is uploaded when you choose one.
              </p>
            )}

            {primaryHash ? (
              <div className="space-y-2">
                <p className="text-xs font-medium uppercase tracking-wide text-subtle">
                  Perceptual hash (Image DNA)
                </p>
                <p className="font-mono text-lg break-all text-ink" aria-live="polite">
                  {primaryHash}
                </p>
                <p className="text-xs text-subtle">
                  Local protection reference: {makeLocalReference(primaryHash)}
                </p>
              </div>
            ) : null}

            <Field
              label="Label (optional)"
              htmlFor="hash-label"
              helper="A short name you will recognise, such as “threat screenshot 1”."
            >
              <Input
                id="hash-label"
                value={label}
                maxLength={200}
                onChange={(event) => setLabel(event.target.value)}
                placeholder="Optional label"
              />
            </Field>

            <div className="flex flex-wrap gap-3">
              <Button
                onClick={handleRegister}
                disabled={!primaryHash || hashing || saving}
                aria-busy={saving}
              >
                <Icon name="ShieldCheck" size={16} className="h-4 w-4" />
                {saving ? "Registering…" : "Register this hash"}
              </Button>
              <Button variant="outline" onClick={handleClear}>
                <Icon name="Trash2" size={16} className="h-4 w-4" />
                Clear local state
              </Button>
            </div>

            {savedCase ? (
              <Alert tone="safe" title={`Registered as ${savedCase}`}>
                The hash is now stored on the server. Your image was not.
              </Alert>
            ) : null}
            {error ? (
              <Alert tone="caution" title="Something went wrong">
                {error}
              </Alert>
            ) : null}
          </CardContent>
        </Card>

        {/* Privacy demonstration */}
        <Card>
          <CardContent className="space-y-4 p-6 pt-6">
            <div className="flex items-center gap-2">
              <Icon name="Lock" size={18} className="h-4.5 w-4.5 text-brand-700" />
              <h2 className="text-base font-semibold text-ink">
                What the server receives
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-body">
              This is the entire request body sent when you register a hash.
              There is no image field, no file name, and no binary data.
            </p>
            <pre className="overflow-x-auto rounded-xl border border-line bg-surface-2/70 p-4 text-xs leading-relaxed text-ink">
{JSON.stringify(serverPayload, null, 2)}
            </pre>
            <div className="space-y-2 text-sm text-body">
              <p className="font-medium text-ink">The image itself:</p>
              <ul className="space-y-1.5">
                <li className="flex gap-2">
                  <Icon name="Check" size={16} className="h-4 w-4 text-safe-600" />
                  Decoded only inside your browser&rsquo;s Canvas.
                </li>
                <li className="flex gap-2">
                  <Icon name="Check" size={16} className="h-4 w-4 text-safe-600" />
                  Never uploaded, stored, or logged.
                </li>
                <li className="flex gap-2">
                  <Icon name="Check" size={16} className="h-4 w-4 text-safe-600" />
                  Local preview cleared when you leave this tool.
                </li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Compare */}
      <Card>
        <CardContent className="space-y-4 p-6 pt-6">
          <div className="flex items-center gap-2">
            <Icon name="Search" size={18} className="h-4.5 w-4.5 text-brand-700" />
            <h2 className="text-base font-semibold text-ink">
              Compare two images (Hamming distance)
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-body">
            Choose a second image. The two hashes are compared bit by bit. A
            small distance means the images are visually similar.
          </p>

          <Field
            label="Choose a second image to compare"
            htmlFor="second-image"
          >
            <Input
              id="second-image"
              type="file"
              accept="image/*"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void handlePickImage(file, "second");
              }}
            />
          </Field>

          {secondHash ? (
            <p className="font-mono text-sm break-all text-body" aria-live="polite">
              Second hash: {secondHash}
            </p>
          ) : null}

          <div className="space-y-2">
            <label
              htmlFor="threshold"
              className="flex items-center justify-between text-sm font-medium text-ink"
            >
              Match threshold
              <span className="font-mono text-xs text-subtle">
                {threshold} / {HASH_BITS} bits
              </span>
            </label>
            <input
              id="threshold"
              type="range"
              min={0}
              max={32}
              value={threshold}
              onChange={(event) => setThreshold(Number(event.target.value))}
              className="w-full accent-brand-700"
            />
          </div>

          {matches ? (
            <Alert
              tone={matches.similar ? "caution" : "note"}
              title={
                matches.similar
                  ? "Possible match (similarity signal)"
                  : "No close match at this threshold"
              }
            >
              Hamming distance: {matches.distance} of {HASH_BITS} bits (
              {similarityPercent(matches.distance)}% similar).{" "}
              {matches.similar
                ? "This is a similarity signal only — it is not proof that an image was leaked."
                : "Raise the threshold if you want to see looser matches."}
            </Alert>
          ) : (
            <p className="text-sm text-subtle">
              Select both images to compare them.
            </p>
          )}

          {isPerceptualHash(secondHash ?? "") && registered.length > 0 ? (
            <p className="text-xs text-subtle">
              Your registered hashes are also compared server-side with a
              configurable threshold on the register dashboard below.
            </p>
          ) : null}
        </CardContent>
      </Card>

      <RegisteredHashes
        items={registered}
        secondHash={secondHash}
        threshold={threshold}
        onRefresh={refreshRegistered}
      />
    </div>
  );
}

function RegisteredHashes({
  items,
  secondHash,
  threshold,
  onRefresh,
}: {
  items: ApiProtectedHash[];
  secondHash: string | null;
  threshold: number;
  onRefresh: () => void | Promise<void>;
}) {
  return (
    <Card>
      <CardContent className="space-y-4 p-6 pt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Icon name="Archive" size={18} className="h-4.5 w-4.5 text-brand-700" />
            <h2 className="text-base font-semibold text-ink">
              Registered protected hashes
            </h2>
            <Badge tone="neutral">{items.length}</Badge>
          </div>
          <Button variant="ghost" size="sm" onClick={() => void onRefresh()}>
            <Icon name="RefreshCw" size={14} className="h-3.5 w-3.5" />
            Refresh
          </Button>
        </div>

        {items.length === 0 ? (
          <p className="text-sm text-subtle">
            No hashes registered yet. Register one above to see it stored on the
            server (the hash only, never the image).
          </p>
        ) : (
          <ul className="divide-y divide-line">
            {items.map((item) => {
              const distance =
                secondHash && isPerceptualHash(secondHash)
                  ? hammingDistance(secondHash, item.phash)
                  : null;
              const close = distance !== null && distance <= threshold;
              return (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink">
                      {item.label ?? "Untitled hash"}
                    </p>
                    <p className="font-mono text-xs break-all text-subtle">
                      {item.phash}
                    </p>
                    <p className="text-xs text-subtle">{item.case_reference}</p>
                  </div>
                  {distance !== null ? (
                    <Badge tone={close ? "caution" : "neutral"}>
                      {close ? "Possible match" : "No match"} · {distance} bits
                    </Badge>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
