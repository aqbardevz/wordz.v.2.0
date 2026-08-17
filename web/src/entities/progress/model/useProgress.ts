"use client";

import { useSyncExternalStore } from "react";
import { getAllCards, getStudyLog, isKnown, subscribe } from "@/entities/srs";
import type { Progress } from "./types";

function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function computeStreak(studyLog: Record<string, number>): number {
  const cursor = new Date();

  if (!(toIsoDate(cursor) in studyLog)) {
    cursor.setDate(cursor.getDate() - 1); // no session yet today — streak can still be "alive" from yesterday
    if (!(toIsoDate(cursor) in studyLog)) return 0;
  }

  let streak = 0;
  while (toIsoDate(cursor) in studyLog) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

function getKnownWordsSnapshot(): number {
  return getAllCards().filter(isKnown).length;
}

function getStreakDaysSnapshot(): number {
  return computeStreak(getStudyLog());
}

function getServerSnapshot(): number {
  return 0;
}

export function useProgress(): Progress {
  const knownWords = useSyncExternalStore(
    subscribe,
    getKnownWordsSnapshot,
    getServerSnapshot,
  );
  const streakDays = useSyncExternalStore(
    subscribe,
    getStreakDaysSnapshot,
    getServerSnapshot,
  );

  return { knownWords, streakDays };
}
