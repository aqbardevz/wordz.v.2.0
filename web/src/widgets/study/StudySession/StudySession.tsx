"use client";

import Link from "next/link";
import { useState } from "react";
import type { Word } from "@/entities/category";
import { type Grade, getCard, logReview, reviewCard, saveCard } from "@/entities/srs";
import { type QueueWord, useRemainingWords } from "../model/useRemainingWords";
import styles from "./StudySession.module.css";

type StudySessionProps = {
  category: string;
  subcategory: string;
  words: Word[];
  backHref: string;
};

export function StudySession({
  category,
  subcategory,
  words,
  backHref,
}: StudySessionProps) {
  const placedWords = words.map((word) => ({ ...word, category, subcategory }));
  const remainingWords = useRemainingWords(placedWords);
  const [queue, setQueue] = useState<QueueWord[] | null>(null);
  const [masteredCount, setMasteredCount] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  if (remainingWords && queue === null) {
    setQueue(remainingWords.words);
  }

  const current = queue?.[0];
  const total = remainingWords?.total ?? 0;

  function handleGrade(grade: Grade) {
    if (!current) return;

    const existing = getCard(current.wordId);
    saveCard(
      reviewCard(existing, grade, {
        wordId: current.wordId,
        category,
        subcategory,
      }),
    );
    logReview();

    setQueue((prev) => {
      if (!prev) return prev;
      const [, ...rest] = prev;
      return grade === "again" ? [...rest, current] : rest;
    });
    if (grade !== "again") {
      setMasteredCount((count) => count + 1);
    }
    setIsFlipped(false);
  }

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
        <p className={styles.doneTitle}>You already know every word here</p>
        <p className={styles.doneSubtitle}>
          Nothing left to review in {subcategory}.
        </p>
        <Link href={backHref} className={styles.doneLink}>
          ← Back to {subcategory}
        </Link>
      </div>
    );
  }

  if (!current) {
    return (
      <div className={styles.card}>
        <p className={styles.doneTitle}>Session complete</p>
        <p className={styles.doneSubtitle}>
          You reviewed {total} {total === 1 ? "word" : "words"} in{" "}
          {subcategory}.
        </p>
        <Link href={backHref} className={styles.doneLink}>
          ← Back to {subcategory}
        </Link>
      </div>
    );
  }

  return (
    <div className={styles.card}>
      <p className={styles.progress}>
        {masteredCount} / {total} mastered · {queue.length} left
      </p>

      <div className={styles.flashcard}>
        <p className={styles.word}>{current.word}</p>
        <p className={styles.transcription}>{current.transcription}</p>
        {isFlipped && (
          <p className={styles.translation}>{current.translation}</p>
        )}
      </div>

      {isFlipped ? (
        <div className={styles.grades}>
          <button
            type="button"
            className={`${styles.gradeButton} ${styles.again}`}
            onClick={() => handleGrade("again")}
          >
            Again
          </button>
          <button
            type="button"
            className={`${styles.gradeButton} ${styles.good}`}
            onClick={() => handleGrade("good")}
          >
            Good
          </button>
          <button
            type="button"
            className={`${styles.gradeButton} ${styles.easy}`}
            onClick={() => handleGrade("easy")}
          >
            Easy
          </button>
        </div>
      ) : (
        <button
          type="button"
          className={styles.revealButton}
          onClick={() => setIsFlipped(true)}
        >
          Show answer
        </button>
      )}
    </div>
  );
}
