"use client";

import { THEME_COOKIE, type Theme } from "./theme";

const CHANGE_EVENT = "theme-store-changed";

function getSystemTheme(): Theme {
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

// The server already rendered the resolved theme onto <html data-theme>
// (from the cookie, or omitted it to defer to prefers-color-scheme), so
// reading that attribute back tells us exactly what's on screen.
export function getTheme(): Theme {
  const attr = document.documentElement.dataset.theme;
  return attr === "light" || attr === "dark" ? attr : getSystemTheme();
}

// Matches what the server always renders pre-toggle (no cookie yet on a
// fresh visit) — used during SSR and the hydration pass so the two never
// disagree; useSyncExternalStore swaps in the real getTheme() right after.
export function getServerTheme(): Theme {
  return "light";
}

export function setTheme(next: Theme): void {
  document.documentElement.dataset.theme = next;
  document.cookie = `${THEME_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function subscribe(onChange: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => window.removeEventListener(CHANGE_EVENT, onChange);
}
