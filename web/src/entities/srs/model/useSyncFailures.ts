import { useSyncExternalStore } from "react";
import { type SyncFailure, getSyncFailures, subscribeSyncFailures } from "./repository";

// A fresh [] on every call breaks useSyncExternalStore's reference-equality
// check for the server snapshot ("should be cached to avoid an infinite
// loop") — reuse one empty array instead.
const EMPTY: SyncFailure[] = [];

function getServerSnapshot(): SyncFailure[] {
  return EMPTY;
}

export function useSyncFailures(): SyncFailure[] {
  return useSyncExternalStore(
    subscribeSyncFailures,
    getSyncFailures,
    getServerSnapshot,
  );
}
