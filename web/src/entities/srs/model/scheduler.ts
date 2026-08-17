import type { CardState, Grade } from "./types";

// Simplified SM-2 (Anki-style). Kept pure/self-contained so this exact
// scheduling logic can move server-side unchanged once a backend exists.
const KNOWN_REPETITIONS_THRESHOLD = 2;
const MIN_EASE_FACTOR = 1.3;
const DEFAULT_EASE_FACTOR = 2.5;
const EASY_BONUS = 1.3;

function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function addDays(date: Date, days: number): string {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return toIsoDate(next);
}

type WordRef = {
  wordId: string;
  category: string;
  subcategory: string;
};

export function reviewCard(
  existing: CardState | undefined,
  grade: Grade,
  word: WordRef,
  today: Date = new Date(),
): CardState {
  const easeFactor = existing?.easeFactor ?? DEFAULT_EASE_FACTOR;

  if (grade === "again") {
    return {
      ...word,
      repetitions: 0,
      easeFactor: Math.max(MIN_EASE_FACTOR, easeFactor - 0.2),
      interval: 1,
      dueDate: addDays(today, 1),
      lastReviewedAt: toIsoDate(today),
    };
  }

  const repetitions = (existing?.repetitions ?? 0) + 1;
  const nextEaseFactor = grade === "easy" ? easeFactor + 0.15 : easeFactor;

  let interval: number;
  if (repetitions === 1) interval = 1;
  else if (repetitions === 2) interval = 6;
  else interval = Math.round((existing?.interval ?? 1) * nextEaseFactor);
  if (grade === "easy") interval = Math.round(interval * EASY_BONUS);

  return {
    ...word,
    repetitions,
    easeFactor: nextEaseFactor,
    interval,
    dueDate: addDays(today, interval),
    lastReviewedAt: toIsoDate(today),
  };
}

export function isKnown(card: CardState): boolean {
  return card.repetitions >= KNOWN_REPETITIONS_THRESHOLD;
}

// For words the user already knows going in — skips the SM-2 ramp-up and
// puts the card straight into "known" state, well outside the review grind.
const KNOWN_INTERVAL_DAYS = 180;

export function markKnown(word: WordRef, today: Date = new Date()): CardState {
  return {
    ...word,
    repetitions: KNOWN_REPETITIONS_THRESHOLD,
    easeFactor: DEFAULT_EASE_FACTOR,
    interval: KNOWN_INTERVAL_DAYS,
    dueDate: addDays(today, KNOWN_INTERVAL_DAYS),
    lastReviewedAt: toIsoDate(today),
  };
}

// For quick-check "don't know" — records that the word has been triaged
// (so quick-check stops asking about it) without pretending any SM-2
// progress happened. Same starting point as a word with no card at all,
// so it still shows up in normal study sessions.
export function markUnknown(word: WordRef, today: Date = new Date()): CardState {
  return {
    ...word,
    repetitions: 0,
    easeFactor: DEFAULT_EASE_FACTOR,
    interval: 0,
    dueDate: toIsoDate(today),
    lastReviewedAt: toIsoDate(today),
  };
}
