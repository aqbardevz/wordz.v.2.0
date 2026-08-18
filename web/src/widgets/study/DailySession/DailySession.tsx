"use client";

import Link from "next/link";
import { type ReactNode, useEffect, useState } from "react";
import {
  type Grade,
  type TodayQueue,
  getCard,
  getTodayQueue,
  getWordId,
  logReview,
  reviewCard,
  saveCard,
  useSrsReady,
} from "@/entities/srs";
import { PronounceButton } from "@/shared/ui/PronounceButton";
import { type PlanItem, TodayList } from "../TodayList";
import styles from "./DailySession.module.css";

type QueueItem = {
  word: string;
  transcription: string;
  translation: string;
  category: string;
  subcategory: string;
  wordId: string;
  isNew: boolean;
};

type Session = {
  queue: QueueItem[];
  plan: PlanItem[];
  total: number;
  newTotal: number;
  dueTotal: number;
  dueBacklogTotal: number;
  toLearnBacklogTotal: number;
};

export function DailySession() {
  const isReady = useSrsReady();
  const [todayQueue, setTodayQueue] = useState<TodayQueue | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [isFlipped, setIsFlipped] = useState(false);

  useEffect(() => {
    getTodayQueue()
      .then(setTodayQueue)
      .catch(() => setLoadError(true));
  }, []);

  // Builds the session from today's frozen batch exactly once (render-body
  // conditional setState — see entities/srs's useSrsReady for why this
  // pattern is used instead of an effect). The server fixes the pool
  // (due+new) for the whole day; only per-item status changes as words
  // get graded, so a reload can never shrink/grow/reorder the pool.
  if (isReady && todayQueue && session === null) {
    const allItems = [
      ...todayQueue.due.map((word) => ({ ...word, isNew: false })),
      ...todayQueue.new.map((word) => ({ ...word, isNew: true })),
    ].map((word) => ({
      ...word,
      wordId: getWordId(word.category, word.subcategory, word.word),
    }));

    const queue: QueueItem[] = allItems
      .filter((item) => item.status === "pending")
      .map((item) => ({
        word: item.word,
        transcription: item.transcription,
        translation: item.translation,
        category: item.category,
        subcategory: item.subcategory,
        wordId: item.wordId,
        isNew: item.isNew,
      }));

    const plan: PlanItem[] = allItems.map((item) => ({
      wordId: item.wordId,
      word: item.word,
      transcription: item.transcription,
      translation: item.translation,
      isNew: item.isNew,
      status: item.status,
      lastGrade: item.lastGrade ?? undefined,
    }));

    setSession({
      queue,
      plan,
      total: allItems.length,
      newTotal: todayQueue.new.length,
      dueTotal: todayQueue.due.length,
      dueBacklogTotal: todayQueue.dueBacklogTotal,
      toLearnBacklogTotal: todayQueue.toLearnBacklogTotal,
    });
  }

  const current = session?.queue[0];
  const doneCount = session
    ? session.plan.filter((item) => item.status === "done").length
    : 0;

  function handleGrade(grade: Grade) {
    if (!current) return;

    const existing = getCard(current.wordId);
    saveCard(
      reviewCard(existing, grade, {
        wordId: current.wordId,
        category: current.category,
        subcategory: current.subcategory,
      }),
    );
    logReview();

    setSession((prev) => {
      if (!prev) return prev;
      const [, ...rest] = prev.queue;
      return {
        ...prev,
        // "Again" pushes to the back of the LIVE queue so it resurfaces
        // later this same sitting; the frozen pool itself never changes.
        queue: grade === "again" ? [...rest, current] : rest,
        plan: prev.plan.map((item) =>
          item.wordId === current.wordId
            ? {
                ...item,
                status: grade === "again" ? "pending" : "done",
                lastGrade: grade,
              }
            : item,
        ),
      };
    });
    setIsFlipped(false);
  }

  let content: ReactNode;

  if (loadError) {
    content = (
      <div className={styles.card}>
        <p className={styles.doneTitle}>Couldn&apos;t load today&apos;s session</p>
        <p className={styles.doneSubtitle}>
          The API might be unreachable. Check your connection and reload the
          page.
        </p>
      </div>
    );
  } else if (!session) {
    content = (
      <div className={styles.card}>
        <p className={styles.doneTitle}>Loading today&apos;s session…</p>
      </div>
    );
  } else if (session.total === 0) {
    content = (
      <div className={styles.card}>
        <p className={styles.doneTitle}>Nothing due today</p>
        <p className={styles.doneSubtitle}>
          No reviews due and no new words queued. Come back tomorrow, or
          raise your daily words limit.
        </p>
        <Link href="/" className={styles.doneLink}>
          ← Back home
        </Link>
      </div>
    );
  } else if (!current) {
    content = (
      <div className={styles.card}>
        <p className={styles.doneTitle}>Today&apos;s session complete</p>
        <p className={styles.doneSubtitle}>
          Reviewed {session.dueTotal} due{" "}
          {session.dueTotal === 1 ? "word" : "words"} and learned{" "}
          {session.newTotal} new {session.newTotal === 1 ? "word" : "words"}.
        </p>
        {session.dueBacklogTotal > session.dueTotal && (
          <p className={styles.doneSubtitle}>
            {session.dueBacklogTotal - session.dueTotal} more{" "}
            {session.dueBacklogTotal - session.dueTotal === 1
              ? "word is"
              : "words are"}{" "}
            still due — they&apos;ll carry forward automatically.
          </p>
        )}
        {session.toLearnBacklogTotal > session.newTotal && (
          <p className={styles.doneSubtitle}>
            {session.toLearnBacklogTotal - session.newTotal} more{" "}
            {session.toLearnBacklogTotal - session.newTotal === 1
              ? "word is"
              : "words are"}{" "}
            still waiting to be learned.
          </p>
        )}
        <Link href="/" className={styles.doneLink}>
          ← Back home
        </Link>
      </div>
    );
  } else {
    content = (
      <div className={styles.card}>
        <p className={styles.progress}>
          {doneCount} / {session.total} today
          {current.isNew && <span className={styles.newBadge}>New</span>}
        </p>

        <div className={styles.flashcard}>
          <div className={styles.wordRow}>
            <p className={styles.word}>{current.word}</p>
            <PronounceButton word={current.word} />
          </div>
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

  return (
    <>
      {content}
      {session && (
        <TodayList items={session.plan} currentWordId={current?.wordId} />
      )}
    </>
  );
}
