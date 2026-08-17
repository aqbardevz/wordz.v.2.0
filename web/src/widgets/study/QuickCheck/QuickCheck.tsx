"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { WordWithLocation } from "@/entities/category";
import { markKnown, markUnknown, saveCard } from "@/entities/srs";
import { type QueueWord, useFilteredWords } from "../model/useFilteredWords";
import styles from "./QuickCheck.module.css";

type QuickCheckProps = {
  words: WordWithLocation[];
  backHref: string;
};

export function QuickCheck({ words, backHref }: QuickCheckProps) {
  // Only words with no card yet — once triaged (known or not), quick-check
  // won't ask about them again. "Don't know" words still surface in normal
  // study sessions via useRemainingWords, just not here.
  const untriagedWords = useFilteredWords(words, (card) => !card);
  const [queue, setQueue] = useState<QueueWord[] | null>(null);
  const [knownCount, setKnownCount] = useState(0);

  if (untriagedWords && queue === null) {
    setQueue(untriagedWords.words);
  }

  const current = queue?.[0];
  const total = untriagedWords?.total ?? 0;

  function handleDecision(knows: boolean) {
    if (!current) return;

    const word = {
      wordId: current.wordId,
      category: current.category,
      subcategory: current.subcategory,
    };
    saveCard(knows ? markKnown(word) : markUnknown(word));
    if (knows) {
      setKnownCount((count) => count + 1);
    }
    setQueue((prev) => (prev ? prev.slice(1) : prev));
  }

  useEffect(() => {
    if (!current) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.repeat) return;
      if (event.key === "Enter") {
        event.preventDefault();
        handleDecision(true);
      } else if (event.key === "Shift") {
        event.preventDefault();
        handleDecision(false);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current]);

  if (!queue) {
    return (
      <div className={styles.card}>
        <p className={styles.doneTitle}>Loading your progress…</p>
      </div>
    );
  }

  if (total === 0) {
    return (
      <div className={styles.card}>
        <p className={styles.doneTitle}>Nothing left to check</p>
        <p className={styles.doneSubtitle}>
          Every word in the dictionary has already been triaged.
        </p>
        <Link href={backHref} className={styles.doneLink}>
          ← Back home
        </Link>
      </div>
    );
  }

  if (!current) {
    return (
      <div className={styles.card}>
        <p className={styles.doneTitle}>Quick check complete</p>
        <p className={styles.doneSubtitle}>
          Marked {knownCount} of {total} words as known this round.
        </p>
        <Link href={backHref} className={styles.doneLink}>
          ← Back home
        </Link>
      </div>
    );
  }

  return (
    <div className={styles.card}>
      <p className={styles.progress}>
        {knownCount} known · {queue.length} / {total} left
      </p>

      <div className={styles.flashcard}>
        <p className={styles.word}>{current.word}</p>
        <p className={styles.transcription}>{current.transcription}</p>
      </div>

      <div className={styles.decisions}>
        <button
          type="button"
          className={`${styles.decisionButton} ${styles.dontKnow}`}
          onClick={() => handleDecision(false)}
        >
          Don&apos;t know
          <span className={styles.key}>Shift</span>
        </button>
        <button
          type="button"
          className={`${styles.decisionButton} ${styles.know}`}
          onClick={() => handleDecision(true)}
        >
          Know
          <span className={styles.key}>Enter</span>
        </button>
      </div>
    </div>
  );
}
