"use client";

import type { WordWithLocation } from "@/entities/category";
import { isKnown } from "@/entities/srs";
import { type FilteredWords, useFilteredWords } from "./useFilteredWords";

export type { QueueWord, FilteredWords as RemainingWords } from "./useFilteredWords";

// Words still worth reviewing in a normal study session: anything without
// a card yet, or with a card that isn't "known" — including words already
// triaged as "don't know" via quick-check.
export function useRemainingWords(
  words: WordWithLocation[],
): FilteredWords | null {
  return useFilteredWords(words, (card) => !card || !isKnown(card));
}
