import type { CardState, Grade } from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
const CHANGE_EVENT = "srs-store-changed";
const SYNC_EVENT = "srs-sync-changed";

// Fixed identity instead of a per-origin localStorage token — this is a
// single-user app, and localStorage being scoped per-origin meant
// progress silently forked every time the dev server's port changed.
// Pinning the device token here keeps it stable regardless of origin.
const DEVICE_TOKEN = "4556f5cc-7a12-4124-85ea-d4594a7ff47a";

let cardsCache: Record<string, CardState> = {};
let studyLogCache: Record<string, number> = {};
let hydrated = false;
let hydrating: Promise<void> | null = null;

function emitChange(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

// Writes that give up (see persist() below) used to just log to the
// console — the optimistic UI update stayed looking "saved" even though
// the server never got it, so a flaky connection could silently drop a
// graded card with zero indication. This tracks those failures so a UI
// banner can surface them, with a bound retry that replays the exact same
// write.
export type SyncFailure = { id: string; message: string };

let syncFailures: SyncFailure[] = [];
const syncRetryFns: Record<string, () => void> = {};

function emitSyncChange(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(SYNC_EVENT));
}

function setSyncFailure(id: string, message: string, retry: () => void): void {
  syncRetryFns[id] = retry;
  syncFailures = [...syncFailures.filter((f) => f.id !== id), { id, message }];
  emitSyncChange();
}

function clearSyncFailure(id: string): void {
  if (!(id in syncRetryFns)) return;
  delete syncRetryFns[id];
  syncFailures = syncFailures.filter((f) => f.id !== id);
  emitSyncChange();
}

export function getSyncFailures(): SyncFailure[] {
  return syncFailures;
}

export function subscribeSyncFailures(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(SYNC_EVENT, onStoreChange);
  return () => window.removeEventListener(SYNC_EVENT, onStoreChange);
}

export function retrySyncFailure(id: string): void {
  syncRetryFns[id]?.();
}

// Dismissing gives up on that write without retrying — the local cache
// keeps its optimistic value until the next hydrate() overwrites it with
// server truth, so the user has been warned and chose to move on.
export function dismissSyncFailure(id: string): void {
  clearSyncFailure(id);
}

function authedFetch(path: string, init?: RequestInit): Promise<Response> {
  return fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      ...init?.headers,
      Authorization: `Bearer ${DEVICE_TOKEN}`,
      "Content-Type": "application/json",
    },
  });
}

// Writes here are fire-and-forget from the caller's perspective (the UI
// already updated optimistically), so failures would otherwise vanish
// silently and leave the server out of sync with what the user sees. One
// retry covers transient blips (e.g. the API restarting); anything past
// that is logged so it's at least visible in the console instead of just
// reverting on the next reload. Returns whether it actually succeeded, so
// callers that need to tell the user (e.g. a settings form) can — a 4xx
// (bad input) fails fast without retrying, since retrying won't help.
async function persist(
  path: string,
  init: RequestInit,
  context: string,
): Promise<boolean> {
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const res = await authedFetch(path, init);
      if (res.ok) return true;
      console.error(`[srs] ${context} failed (attempt ${attempt}): HTTP ${res.status}`);
      if (res.status >= 400 && res.status < 500) return false;
    } catch (error) {
      console.error(`[srs] ${context} failed (attempt ${attempt}):`, error);
    }
    if (attempt === 1) await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  console.error(`[srs] ${context} did not persist after retrying`);
  return false;
}

async function hydrate(): Promise<void> {
  const res = await authedFetch("/api/srs/state");
  const data = (await res.json()) as {
    cards: CardState[];
    studyLog: Record<string, number>;
  };
  cardsCache = Object.fromEntries(data.cards.map((card) => [card.wordId, card]));
  studyLogCache = data.studyLog;
  hydrated = true;
  emitChange();
}

// Loads server state into the in-memory cache the first time any component
// subscribes, then plugs into useSyncExternalStore via emitChange() once
// ready (server snapshot is empty, matching the pre-hydration state).
export function subscribe(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  if (!hydrated && !hydrating) {
    hydrating = hydrate().catch(() => {
      hydrating = null;
    });
  }
  window.addEventListener(CHANGE_EVENT, onStoreChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onStoreChange);
  };
}

export function isHydrated(): boolean {
  return hydrated;
}

export function getAllCards(): CardState[] {
  return Object.values(cardsCache);
}

export function getCard(wordId: string): CardState | undefined {
  return cardsCache[wordId];
}

export function saveCard(card: CardState): void {
  cardsCache = { ...cardsCache, [card.wordId]: card };
  emitChange();

  const failureId = `card:${card.wordId}`;
  const displayWord = card.wordId.split("::").pop() ?? card.wordId;
  void persist(
    `/api/srs/cards/${encodeURIComponent(card.wordId)}`,
    { method: "PUT", body: JSON.stringify(card) },
    `save card ${card.wordId}`,
  ).then((ok) => {
    if (ok) clearSyncFailure(failureId);
    else
      setSyncFailure(
        failureId,
        `Couldn't save progress for "${displayWord}"`,
        () => saveCard(card),
      );
  });
}

// Review counts per day (yyyy-mm-dd), used for the streak and heatmap.
export function getStudyLog(): Record<string, number> {
  return studyLogCache;
}

export function logReview(date: Date = new Date()): void {
  const iso = date.toISOString().slice(0, 10);
  studyLogCache = {
    ...studyLogCache,
    [iso]: (studyLogCache[iso] ?? 0) + 1,
  };
  emitChange();

  const failureId = `study-log:${iso}`;
  void persist(
    "/api/srs/study-log/today",
    { method: "POST" },
    "log review",
  ).then((ok) => {
    if (ok) clearSyncFailure(failureId);
    else
      setSyncFailure(failureId, "Couldn't save today's review count", () =>
        logReview(date),
      );
  });
}

export type TodayWord = {
  word: string;
  transcription: string;
  translation: string;
  category: string;
  subcategory: string;
  status: "pending" | "done";
  lastGrade: Grade | null;
};

export type TodayQueue = {
  due: TodayWord[];
  new: TodayWord[];
  dailyWordsLimit: number;
  dueBacklogTotal: number;
  toLearnBacklogTotal: number;
};

export async function getTodayQueue(): Promise<TodayQueue> {
  const res = await authedFetch("/api/srs/today");
  return res.json();
}

export async function getSettings(): Promise<{ dailyWordsLimit: number }> {
  const res = await authedFetch("/api/srs/settings");
  return res.json();
}

export async function updateDailyWordsLimit(value: number): Promise<boolean> {
  return persist(
    "/api/srs/settings",
    { method: "PATCH", body: JSON.stringify({ dailyWordsLimit: value }) },
    "update daily words limit",
  );
}
