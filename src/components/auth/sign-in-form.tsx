"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { KelelaLogo } from "@/components/brand/kelela-logo";
import { useAuth } from "@/components/auth/auth-provider";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { ApiError } from "@/lib/api";

type Mode = "sign-in" | "create";

const MIN_PASSWORD_LENGTH = 8;

/** Turn an API failure into calm, non-technical wording. */
function describeError(cause: unknown): string {
  if (cause instanceof ApiError) {
    if (cause.status === 401) {
      return "That email and password did not match. Please check them and try again.";
    }
    if (cause.status === 409) {
      return "An account already exists for that email. Try signing in instead.";
    }
    if (cause.status === 429) {
      return "There have been too many attempts. Please wait a moment and try again.";
    }
    if (cause.status === 422) {
      const first = cause.details[0]?.message;
      return first
        ? `That did not go through: ${first}`
        : "Please check the details and try again.";
    }
    return "Kelela could not complete that just now. You can try again.";
  }
  return "Kelela could not reach the server. Check your connection and try again.";
}

export function SignInForm({ nextPath }: { nextPath: string }) {
  const router = useRouter();
  const { status, user, signIn, signUp } = useAuth();

  const [mode, setMode] = React.useState<Mode>("sign-in");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [displayName, setDisplayName] = React.useState("");
  const [working, setWorking] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // Already signed in (or just signed in): leave the auth page.
  React.useEffect(() => {
    if (status === "authenticated") {
      router.replace(nextPath);
    }
  }, [status, router, nextPath]);

  const isCreate = mode === "create";
  const canSubmit =
    email.trim().length > 0 &&
    password.length > 0 &&
    (!isCreate || displayName.trim().length > 0) &&
    !working;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) return;
    setWorking(true);
    setError(null);
    try {
      if (isCreate) {
        await signUp({
          email: email.trim(),
          password,
          display_name: displayName.trim(),
        });
      } else {
        await signIn({ email: email.trim(), password });
      }
      router.replace(nextPath);
    } catch (cause) {
      setError(describeError(cause));
    } finally {
      setWorking(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <Link href="/" aria-label="Kelela home">
            <KelelaLogo />
          </Link>
          <p className="max-w-sm text-sm leading-relaxed text-body">
            {isCreate
              ? "Create an account to keep your own incident records. Kelela only saves what you choose to save."
              : "Sign in to reach your saved incident records."}
          </p>
        </div>

        <Card>
          <CardContent className="space-y-5 p-6 pt-6">
            <div
              role="tablist"
              aria-label="Sign in or create an account"
              className="grid grid-cols-2 gap-1 rounded-full border border-line bg-surface-2 p-1 text-sm"
            >
              {(
                [
                  { id: "sign-in", label: "Sign in" },
                  { id: "create", label: "Create account" },
                ] as const
              ).map((option) => {
                const active = mode === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setMode(option.id);
                      setError(null);
                    }}
                    className={
                      active
                        ? "rounded-full bg-surface px-3 py-1.5 font-medium text-ink shadow-soft"
                        : "rounded-full px-3 py-1.5 font-medium text-subtle transition-colors hover:text-ink"
                    }
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>

            {error ? (
              <Alert tone="caution" title="That did not work">
                {error}
              </Alert>
            ) : null}

            <form className="space-y-4" onSubmit={handleSubmit} noValidate>
              {isCreate ? (
                <Field label="Name to show you" htmlFor="display-name">
                  <Input
                    id="display-name"
                    name="display_name"
                    autoComplete="name"
                    value={displayName}
                    onChange={(event) => setDisplayName(event.target.value)}
                    placeholder="How Kelela should greet you"
                  />
                </Field>
              ) : null}

              <Field label="Email" htmlFor="email">
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                />
              </Field>

              <Field
                label="Password"
                htmlFor="password"
                helper={
                  isCreate
                    ? `At least ${MIN_PASSWORD_LENGTH} characters, including a letter and a number.`
                    : undefined
                }
              >
                <Input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete={isCreate ? "new-password" : "current-password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
              </Field>

              <Button
                type="submit"
                fullWidth
                disabled={!canSubmit}
                aria-busy={working}
              >
                {working ? (
                  <Icon
                    name="RefreshCw"
                    size={16}
                    className="h-4 w-4 animate-spin"
                  />
                ) : null}
                {isCreate ? "Create account" : "Sign in"}
              </Button>
            </form>

            <p className="flex items-start gap-2 text-xs leading-relaxed text-subtle">
              <Icon
                name="Lock"
                size={14}
                className="mt-0.5 h-3.5 w-3.5 shrink-0"
              />
              Your session is kept in a secure cookie. Kelela never stores your
              password in the browser, and nothing from an ActionBridge
              assessment is saved unless you create a case.
            </p>
          </CardContent>
        </Card>

        <p className="text-center text-sm text-body">
          {user ? null : (
            <Link
              href="/"
              className="font-medium text-brand-700 hover:text-brand-800"
            >
              Return to the home page
            </Link>
          )}
        </p>
      </div>
    </main>
  );
}
