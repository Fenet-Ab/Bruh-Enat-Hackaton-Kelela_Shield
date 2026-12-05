"use client";

import * as React from "react";
import { ApiError, authApi } from "@/lib/api";
import type { ApiUser } from "@/lib/api";

/**
 * Session state for the real Phase 2 account system.
 *
 * The browser holds an HttpOnly session cookie it cannot read; only the backend
 * can resolve it. This provider asks the backend who is signed in and exposes
 * the answer. Nothing about the session is stored in `localStorage`.
 */

type AuthStatus = "loading" | "authenticated" | "anonymous";

interface AuthContextValue {
  status: AuthStatus;
  user: ApiUser | null;
  refresh: () => Promise<void>;
  signIn: (input: { email: string; password: string }) => Promise<ApiUser>;
  signUp: (input: {
    email: string;
    password: string;
    display_name: string;
  }) => Promise<ApiUser>;
  signOut: () => Promise<void>;
}

const AuthContext = React.createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = React.useState<AuthStatus>("loading");
  const [user, setUser] = React.useState<ApiUser | null>(null);

  const refresh = React.useCallback(async () => {
    try {
      const me = await authApi.me();
      setUser(me);
      setStatus("authenticated");
    } catch {
      // A 401 means no session; any other failure (for example the backend is
      // not running) is presented the same way: not signed in. We never assume
      // a session exists that we could not confirm.
      setUser(null);
      setStatus("anonymous");
    }
  }, []);

  React.useEffect(() => {
    void refresh();
  }, [refresh]);

  const signIn = React.useCallback(
    async (input: { email: string; password: string }) => {
      const me = await authApi.login(input);
      setUser(me);
      setStatus("authenticated");
      return me;
    },
    [],
  );

  const signUp = React.useCallback(
    async (input: { email: string; password: string; display_name: string }) => {
      // Register, then sign in so the user lands in their workspace directly.
      await authApi.register(input);
      const me = await authApi.login({
        email: input.email,
        password: input.password,
      });
      setUser(me);
      setStatus("authenticated");
      return me;
    },
    [],
  );

  const signOut = React.useCallback(async () => {
    try {
      await authApi.logout();
    } catch (cause) {
      // Even if the network call fails, drop local session state.
      if (!(cause instanceof ApiError)) throw cause;
    } finally {
      setUser(null);
      setStatus("anonymous");
    }
  }, []);

  const value = React.useMemo<AuthContextValue>(
    () => ({ status, user, refresh, signIn, signUp, signOut }),
    [status, user, refresh, signIn, signUp, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return context;
}
