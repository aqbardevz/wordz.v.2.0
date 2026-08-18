"use client";

import { type MouseEvent, useState } from "react";
import { IoEyeOffOutline, IoEyeOutline } from "react-icons/io5";
import type { Grade } from "@/entities/srs";
import { PronounceButton } from "@/shared/ui/PronounceButton";
import styles from "./TodayList.module.css";

export type PlanItem = {
  wordId: string;
  word: string;
  transcription: string;
  translation: string;
  isNew: boolean;
  status: "pending" | "done";
  lastGrade?: Grade;
};

type TodayListProps = {
  items: PlanItem[];
  currentWordId?: string;
};

const GRADE_LABEL: Record<Grade, string> = {
  again: "Again",
  good: "Good",
  easy: "Easy",
};

export function TodayList({ items, currentWordId }: TodayListProps) {
  const [revealed, setRevealed] = useState<Set<string>>(new Set());

  if (items.length === 0) return null;

  function toggleReveal(wordId: string) {
    setRevealed((prev) => {
      const next = new Set(prev);
      if (next.has(wordId)) {
        next.delete(wordId);
      } else {
        next.add(wordId);
      }
      return next;
    });
  }

  const pendingWordIds = items
    .filter((item) => item.status === "pending")
    .map((item) => item.wordId);
  const allRevealed =
    pendingWordIds.length > 0 &&
    pendingWordIds.every((wordId) => revealed.has(wordId));

  function toggleRevealAll(event: MouseEvent<HTMLButtonElement>) {
    // Prevent the click from bubbling to <summary> and collapsing the list.
    event.preventDefault();
    event.stopPropagation();
    setRevealed(allRevealed ? new Set() : new Set(pendingWordIds));
  }

  return (
    <details className={styles.details} open>
      <summary className={styles.summary}>
        <span>Today&apos;s words</span>
        <span className={styles.count}>{items.length}</span>
        <button
          type="button"
          className={styles.revealAllButton}
          onClick={toggleRevealAll}
        >
          {allRevealed ? "Hide all" : "Show all"}
        </button>
      </summary>
      <ul className={styles.list}>
        {items.map((item) => {
          const isCurrent = item.wordId === currentWordId;
          const isRevealed = revealed.has(item.wordId);

          return (
            <li
              key={item.wordId}
              className={`${styles.item} ${isCurrent ? styles.current : ""}`}
            >
              <span className={styles.word}>
                {item.word}
                <PronounceButton
                  word={item.word}
                  className={styles.pronounceButton}
                />
                {item.isNew && <span className={styles.newBadge}>New</span>}
                {item.status === "pending" && item.lastGrade === "again" && (
                  <span className={styles.retryBadge}>↻ retry</span>
                )}
              </span>

              {item.status === "done" && item.lastGrade ? (
                <>
                  <span className={styles.translation}>
                    {item.translation}
                  </span>
                  <span
                    className={`${styles.grade} ${styles[item.lastGrade]}`}
                  >
                    {GRADE_LABEL[item.lastGrade]}
                  </span>
                </>
              ) : (
                <>
                  {isRevealed ? (
                    <span className={styles.reveal}>
                      <span className={styles.revealTranscription}>
                        {item.transcription}
                      </span>
                      <span className={styles.translation}>
                        {item.translation}
                      </span>
                    </span>
                  ) : (
                    <span className={styles.pendingLabel}>
                      {isCurrent ? "current" : "queued"}
                    </span>
                  )}
                  <button
                    type="button"
                    className={styles.revealButton}
                    onClick={() => toggleReveal(item.wordId)}
                    aria-label={
                      isRevealed ? "Hide translation" : "Show translation"
                    }
                  >
                    {isRevealed ? <IoEyeOffOutline /> : <IoEyeOutline />}
                  </button>
                </>
              )}
            </li>
          );
        })}
      </ul>
    </details>
  );
}
