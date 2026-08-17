"use client";

import { useSyncExternalStore } from "react";
import { getStudyLog, subscribe } from "@/entities/srs";
import type { ActivityDay } from "./types";

const MONTHS_BACK = 2; // + current month = 3 months total
const LEVEL_THRESHOLDS = [1, 4, 9, 16]; // reviews/day -> heatmap level 1..4
const EMPTY_ACTIVITY: ActivityDay[] = [];

function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function levelFor(reviewCount: number): number {
  let level = 0;
  for (const threshold of LEVEL_THRESHOLDS) {
    if (reviewCount >= threshold) level += 1;
  }
  return level;
}

function buildActivity(): ActivityDay[] {
  const log = getStudyLog();
  const today = new Date();
  const start = new Date(
    today.getFullYear(),
    today.getMonth() - MONTHS_BACK,
    1,
  );
  const days: ActivityDay[] = [];

  for (
    let date = new Date(start);
    date <= today;
    date.setDate(date.getDate() + 1)
  ) {
    const iso = toIsoDate(date);
    days.push({ date: iso, level: levelFor(log[iso] ?? 0) });
  }

  return days;
}

// useSyncExternalStore requires a stable (Object.is-equal) snapshot when
// nothing changed, so the array is cached and only rebuilt on real updates.
let cachedActivity: ActivityDay[] | null = null;

function getActivitySnapshot(): ActivityDay[] {
  if (cachedActivity === null) {
    cachedActivity = buildActivity();
  }
  return cachedActivity;
}

function subscribeToActivity(onStoreChange: () => void): () => void {
  return subscribe(() => {
    cachedActivity = null;
    onStoreChange();
  });
}

function getServerSnapshot(): ActivityDay[] {
  return EMPTY_ACTIVITY;
}

export function useActivity(): ActivityDay[] {
  return useSyncExternalStore(
    subscribeToActivity,
    getActivitySnapshot,
    getServerSnapshot,
  );
}
