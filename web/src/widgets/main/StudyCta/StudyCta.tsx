"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { IoArrowForward, IoFlashOutline } from "react-icons/io5";
import { getTodayQueue } from "@/entities/srs";
import styles from "./StudyCta.module.css";

export function StudyCta() {
  const [counts, setCounts] = useState<{ due: number; new: number } | null>(
    null,
  );
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    getTodayQueue()
      .then((data) => setCounts({ due: data.due.length, new: data.new.length }))
      .catch(() => setLoadError(true));
  }, []);

  return (
    <Link href="/study" className={styles.cta}>
      <span className={styles.iconWrap}>
        <IoFlashOutline className={styles.icon} />
      </span>
      <span className={styles.text}>
        <span className={styles.title}>Study</span>
        <span className={styles.subtitle}>
          {loadError
            ? "Couldn't load — tap to try again"
            : counts
              ? `${counts.due} to review · ${counts.new} new today`
              : "Loading today's session…"}
        </span>
      </span>
      <IoArrowForward className={styles.arrow} />
    </Link>
  );
}
