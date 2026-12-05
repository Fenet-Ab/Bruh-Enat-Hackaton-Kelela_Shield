"use client";

import * as React from "react";
import Link from "next/link";
import { Alert, SampleTag } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/dialog";
import { Label, Select } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { Switch } from "@/components/ui/switch";
import { DEMO_STORAGE_PREFIX } from "@/lib/demo-state";
import { clearDemoState, listDemoKeys } from "@/lib/demo-state";
import { PRIVACY_PRINCIPLES } from "@/lib/constants";

const SETTINGS_KEY = `${DEMO_STORAGE_PREFIX}settings`;

const languageOptions = [
  { value: "am", label: "Amharic (አማርኛ)" },
  { value: "en", label: "English" },
  { value: "mixed", label: "Amharish (mixed Amharic and English)" },
  { value: "other", label: "Other" },
];

interface DemoPreferences {
  language: string;
  reduceMotion: boolean;
  largeText: boolean;
}

const defaultPreferences: DemoPreferences = {
  language: "en",
  reduceMotion: false,
  largeText: false,
};

export function SettingsPanel() {
  const [preferences, setPreferences] =
    React.useState<DemoPreferences>(defaultPreferences);
  const [loaded, setLoaded] = React.useState(false);
  const [clearOpen, setClearOpen] = React.useState(false);
  const [clearResult, setClearResult] = React.useState<string | null>(null);
  const [storedKeyCount, setStoredKeyCount] = React.useState(0);

  // Load any previously stored demonstration preferences.
  React.useEffect(() => {
    try {
      const raw = window.localStorage.getItem(SETTINGS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<DemoPreferences>;
        setPreferences({ ...defaultPreferences, ...parsed });
      }
      setStoredKeyCount(listDemoKeys().length);
    } catch {
      // Corrupt or unavailable storage: fall back to defaults silently.
    }
    setLoaded(true);
  }, []);

  // Apply and persist preferences.
  React.useEffect(() => {
    if (!loaded) return;

    const root = document.documentElement;
    root.classList.toggle("reduce-motion", preferences.reduceMotion);
    root.classList.toggle("text-large", preferences.largeText);

    try {
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(preferences));
      setStoredKeyCount(listDemoKeys().length);
    } catch {
      // Ignore storage failures; the interface still behaves correctly.
    }
  }, [preferences, loaded]);

  const update = <Key extends keyof DemoPreferences>(
    key: Key,
    value: DemoPreferences[Key],
  ) => {
    setPreferences((current) => ({ ...current, [key]: value }));
    setClearResult(null);
  };

  const handleClear = () => {
    const removed = clearDemoState();

    setPreferences(defaultPreferences);
    const root = document.documentElement;
    root.classList.remove("reduce-motion", "text-large");

    setStoredKeyCount(listDemoKeys().length);
    setClearOpen(false);
    setClearResult(
      removed === 0
        ? "No locally stored demonstration values were found, so nothing needed to be removed."
        : `Removed ${removed} locally stored demonstration value${removed === 1 ? "" : "s"} and reset preferences.`,
    );
  };

  return (
    <div className="space-y-6">
      {/* Language */}
      <Card>
        <CardHeader>
          <CardTitle as="h2">Language preference</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="max-w-md space-y-2">
            <Label htmlFor="language-preference">
              Preferred language for guidance
            </Label>
            <Select
              id="language-preference"
              value={preferences.language}
              onChange={(event) => update("language", event.target.value)}
            >
              {languageOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </div>
          <Alert tone="note" title="Demonstration only">
            Changing this preference is stored in your browser so the interface
            remembers it. It is not yet linked to the language you choose inside
            ActionBridge, so it does not currently change any guidance content.
          </Alert>
        </CardContent>
      </Card>

      {/* Interface preferences */}
      <Card>
        <CardHeader>
          <CardTitle as="h2">Interface preferences</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <Switch
            id="reduce-motion"
            checked={preferences.reduceMotion}
            onCheckedChange={(value) => update("reduceMotion", value)}
            label="Reduce interface animation"
            description="Removes smooth scrolling and animation transitions across the interface. Useful if movement is distracting or uncomfortable."
          />
          <div className="border-t border-line pt-5">
            <Switch
              id="large-text"
              checked={preferences.largeText}
              onCheckedChange={(value) => update("largeText", value)}
              label="Use larger interface text"
              description="Increases the base text size across the whole interface."
            />
          </div>
          <p className="flex items-start gap-2 rounded-xl border border-line bg-surface-2/60 p-3.5 text-xs leading-relaxed text-subtle">
            <Icon name="Info" size={14} className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            Both options apply immediately. They are applied by this browser
            only and are not linked to any account.
          </p>
        </CardContent>
      </Card>

      {/* Privacy information */}
      <Card>
        <CardHeader>
          <CardTitle as="h2">Privacy information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <ul className="space-y-4">
            {PRIVACY_PRINCIPLES.map((principle) => (
              <li key={principle.title} className="flex gap-3">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-safe-50 text-safe-600">
                  <Icon name="Check" size={12} className="h-3 w-3" />
                </span>
                <div>
                  <p className="text-sm font-medium text-ink">
                    {principle.title}
                  </p>
                  <p className="mt-0.5 text-sm leading-relaxed text-body">
                    {principle.detail}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <div className="rounded-xl border border-line bg-surface-2/60 p-4">
            <p className="text-sm font-medium text-ink">
              What Kelela does not claim
            </p>
            <ul className="mt-2.5 space-y-1.5 text-sm leading-relaxed text-body">
              {[
                "It does not make you anonymous.",
                "It does not guarantee that information stays private.",
                "It does not remove content from platforms for you.",
                "It does not erase browser history, screenshots, or network records.",
                "It is not a substitute for legal or professional advice.",
              ].map((item) => (
                <li key={item} className="flex gap-2">
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1 w-1 shrink-0 rounded-full bg-line-strong"
                  />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* Quick exit explanation */}
      <Card>
        <CardHeader>
          <CardTitle as="h2">Quick Exit</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm leading-relaxed text-body">
            The Quick Exit control is always available in the top bar. It leaves
            the safety interface for a neutral page and clears local
            demonstration values from this browser.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-safe-100 bg-safe-50 p-4">
              <p className="flex items-center gap-2 text-sm font-medium text-safe-700">
                <Icon name="Check" size={14} className="h-3.5 w-3.5" />
                What it does
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-body">
                Navigates away immediately to a neutral page and removes local
                demonstration values such as saved preferences.
              </p>
            </div>
            <div className="rounded-xl border border-caution-100 bg-caution-50 p-4">
              <p className="flex items-center gap-2 text-sm font-medium text-caution-700">
                <Icon name="TriangleAlert" size={14} className="h-3.5 w-3.5" />
                What it cannot do
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-body">
                It cannot erase your browser history, screenshots, network
                records, or anything already shared outside this browser.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Demo workspace controls */}
      <Card>
        <CardHeader>
          <CardTitle as="h2">Demo workspace controls</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-ink">
                Locally stored demonstration values
              </p>
              <p className="mt-0.5 text-sm text-subtle">
                {storedKeyCount} value{storedKeyCount === 1 ? "" : "s"} currently
                stored in this browser.
              </p>
            </div>
            <Button variant="danger" onClick={() => setClearOpen(true)}>
              <Icon name="Trash2" size={16} className="h-4 w-4" />
              Clear demonstration data
            </Button>
          </div>

          {clearResult ? (
            <Alert tone="safe" title="Demonstration data cleared">
              {clearResult}
            </Alert>
          ) : null}

          <p className="flex items-start gap-2 rounded-xl border border-line bg-surface-2/60 p-3.5 text-xs leading-relaxed text-subtle">
            <Icon name="Info" size={14} className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            This control only removes values stored by this demonstration in
            your browser. It does not affect anything outside the browser.
          </p>
        </CardContent>
      </Card>

      {/* Data handling */}
      <Card>
        <CardHeader>
          <CardTitle as="h2">How data is handled in this phase</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <ul className="space-y-3 text-sm leading-relaxed text-body">
            {[
              "Kelela has a backend and an account system. A record is stored only when a signed-in person chooses to create one.",
              "In ActionBridge, your description is sent to Kelela's backend for analysis, and relevant text is sent to Google Gemini when AI analysis is available. It is not saved to an incident unless you choose to.",
              "Files chosen in the Evidence Vault are only previewed locally. They are never uploaded or transmitted.",
              "Incidents, evidence items, and support services on screen are fictional sample data.",
              "Interface preferences are kept in this browser under a demonstration prefix so they can be cleared deliberately.",
            ].map((item) => (
              <li key={item} className="flex gap-3">
                <span
                  aria-hidden="true"
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-400"
                />
                {item}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Implemented vs planned */}
      <Card>
        <CardHeader>
          <CardTitle as="h2">What works today and what is planned</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="divide-y divide-line">
            {[
              {
                label: "Navigation across all pages",
                state: "implemented" as const,
              },
              { label: "ActionBridge five-step flow", state: "implemented" as const },
              { label: "Search and filters", state: "implemented" as const },
              { label: "Interactive safety checklist", state: "implemented" as const },
              {
                label: "Interface preferences (motion, text size)",
                state: "implemented" as const,
              },
              {
                label: "AI-assisted threat analysis (ActionBridge)",
                state: "implemented" as const,
              },
              {
                label: "Accounts and secure sessions",
                state: "implemented" as const,
              },
              {
                label: "Encrypted evidence storage and integrity checks",
                state: "planned" as const,
              },
              { label: "Verified local support contacts", state: "planned" as const },
              { label: "Translation of guidance content", state: "planned" as const },
            ].map((row) => (
              <li
                key={row.label}
                className="flex items-center justify-between gap-3 py-2.5 text-sm"
              >
                <span className="text-body">{row.label}</span>
                <Badge tone={row.state === "implemented" ? "safe" : "neutral"}>
                  {row.state === "implemented" ? "Works now" : "Planned"}
                </Badge>
              </li>
            ))}
          </ul>
          <p className="mt-4 flex items-center gap-2 text-xs text-subtle">
            <SampleTag />
            <Link
              href="/"
              className="font-medium text-brand-700 hover:text-brand-800"
            >
              Back to the product overview
            </Link>
          </p>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={clearOpen}
        onClose={() => setClearOpen(false)}
        onConfirm={handleClear}
        title="Clear demonstration data from this browser?"
        description="This removes locally stored demonstration values and resets your interface preferences."
        confirmLabel="Clear data"
        cancelLabel="Cancel"
        tone="danger"
      >
        <p className="text-sm leading-relaxed text-body">
          This cannot remove browser history, screenshots, or anything that has
          already been shared outside this browser. If you need to leave the
          interface quickly, use the Quick Exit control instead.
        </p>
      </ConfirmDialog>
    </div>
  );
}
