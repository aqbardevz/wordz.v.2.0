"use client";

import { useEffect, useState } from "react";
import { getSettings, updateDailyWordsLimit } from "@/entities/srs";
import styles from "./DailyLimitControl.module.css";

const MIN = 1;
const MAX = 200;

type Status = "idle" | "saving" | "saved" | "error";

export function DailyLimitControl() {
  const [value, setValue] = useState<number | null>(null);
  const [status, setStatus] = useState<Status>("idle");

  useEffect(() => {
    getSettings().then((settings) => setValue(settings.dailyWordsLimit));
  }, []);

  function handleChange(next: number) {
    setValue(next);
    setStatus("idle");
  }

  function handleBlur() {
    if (value === null || Number.isNaN(value)) return;

    const clamped = Math.min(MAX, Math.max(MIN, Math.round(value)));
    setValue(clamped);
    setStatus("saving");
    void updateDailyWordsLimit(clamped).then((ok) => {
      setStatus(ok ? "saved" : "error");
    });
  }

  if (value === null) return null;

  return (
    <div className={styles.control}>
      <label htmlFor="daily-limit" className={styles.label}>
        Words per day
      </label>
      <input
        id="daily-limit"
        type="number"
        min={MIN}
        max={MAX}
        value={value}
        onChange={(event) => handleChange(Number(event.target.value))}
        onBlur={handleBlur}
        className={styles.input}
      />
      <p className={styles.hint}>
        Caps today&apos;s whole list. Due reviews fill it first; new words
        only appear if there&apos;s room left.
      </p>
      {status === "saving" && <span className={styles.status}>Saving…</span>}
      {status === "error" && (
        <span className={styles.statusError}>Couldn&apos;t save, try again</span>
      )}
    </div>
  );
}
