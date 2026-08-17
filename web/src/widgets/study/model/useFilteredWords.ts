"use client";

import { useState } from "react";
import type { WordWithLocation } from "@/entities/category";
import { type CardState, getCard, getWordId, useSrsReady } from "@/entities/srs";

export type QueueWord = WordWithLocation & { wordId: string };

export type FilteredWords = {
  words: QueueWord[];
  total: number;
};

// Shared by StudySession and QuickCheck: waits for the SRS cache to
// hydrate, then keeps whatever words pass `predicate` given their current
// card (undefined if the word has never been touched). Resolved once per
// mount (guarded conditional setState during render, React's documented
// escape hatch for "derive once when a condition becomes true" — see
// https://react.dev/learn/you-might-not-need-an-effect); grading during
// the session updates cards but doesn't reshuffle this list.
export function useFilteredWords(
  words: WordWithLocation[],
  predicate: (card: CardState | undefined) => boolean,
): FilteredWords | null {
  const isReady = useSrsReady();
  const [result, setResult] = useState<FilteredWords | null>(null);

  if (isReady && result === null) {
    const filtered = words
      .map((word) => ({
        ...word,
        wordId: getWordId(word.category, word.subcategory, word.word),
      }))
      .filter((word) => predicate(getCard(word.wordId)));
    setResult({ words: filtered, total: filtered.length });
  }

  return result;
}
