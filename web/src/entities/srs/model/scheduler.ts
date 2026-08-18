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
    // Stays due *today* (not +1 day) — a lapsed card should come back
    // around in the same day's session, whether that's later in the same
    // sitting (client-side requeue) or after leaving and reopening the
    // app the same day (server-side dueDate has to agree, or the word
    // silently vanishes from "today" until the next calendar day).
    return {
      ...word,
      repetitions: 0,
      easeFactor: Math.max(MIN_EASE_FACTOR, easeFactor - 0.2),
      interval: 0,
      dueDate: toIsoDate(today),
      lastReviewedAt: toIsoDate(today),
      lastGrade: grade,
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
    lastGrade: grade,
  };
}

export function isKnown(card: CardState): boolean {
  return card.repetitions >= KNOWN_REPETITIONS_THRESHOLD;
}
