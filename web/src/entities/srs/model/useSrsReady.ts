"use client";

import { useSyncExternalStore } from "react";
import { isHydrated, subscribe } from "./repository";

function getServerSnapshot(): boolean {
  return false;
}

// True once the in-memory card/study-log cache has been hydrated from the
// server. Card writes derive their "existing" state by reading the cache
// synchronously (see StudySession), so callers must wait for this before
// letting the user grade a card — otherwise a review right after page load
// can race the initial fetch and get treated as first-time.
export function useSrsReady(): boolean {
  return useSyncExternalStore(subscribe, isHydrated, getServerSnapshot);
}
