"use client";

/**
 * Phase 1 has no backend, so there is no server-side state to clear.
 * Anything the interface keeps locally is namespaced with this prefix so the
 * Quick Exit control and the Settings screen can clear it deliberately.
 */
export const DEMO_STORAGE_PREFIX = "kelela:demo:";

export function listDemoKeys(): string[] {
  if (typeof window === "undefined") return [];
  const keys: string[] = [];

  for (let index = 0; index < window.localStorage.length; index += 1) {
    const key = window.localStorage.key(index);
    if (key && key.startsWith(DEMO_STORAGE_PREFIX)) keys.push(key);
  }
  return keys;
}

/**
 * Removes locally stored demo values only.
 *
 * This cannot remove browser history, screenshots, network records, or
 * anything that has already been transmitted outside the browser.
 */
export function clearDemoState(): number {
  if (typeof window === "undefined") return 0;
  const keys = listDemoKeys();
  keys.forEach((key) => window.localStorage.removeItem(key));
  return keys.length;
}
