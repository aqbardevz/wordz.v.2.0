"use client";

import Link from "next/link";
import { useCategoryKnownCount } from "@/entities/progress";
import { getProgressColor } from "@/shared/lib/getProgressColor";
import styles from "./CountCard.module.css";

type CountCardProps = {
  title: string;
  wordsCount: number;
  href?: string;
  progressScope: {
    category: string;
    subcategory?: string;
  };
};

export function CountCard({
  title,
  wordsCount,
  href,
  progressScope,
}: CountCardProps) {
  const knownCount = useCategoryKnownCount(progressScope);
  const progressPercent =
    wordsCount > 0
      ? Math.min(100, Math.round((knownCount / wordsCount) * 100))
      : 0;

  const content = (
    <>
      <span className={styles.title}>{title}</span>
      <span className={styles.count}>
        {knownCount} / {wordsCount}
      </span>
      <span
        className={styles.progressTrack}
        role="progressbar"
        aria-valuenow={progressPercent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${progressPercent}% learned`}
      >
        <span
          className={styles.progressFill}
          style={{
            width: `${progressPercent}%`,
            backgroundColor: getProgressColor(progressPercent),
          }}
        />
      </span>
    </>
  );

  if (href) {
    return (
      <Link href={href} className={styles.card}>
        {content}
      </Link>
    );
  }

  return <div className={styles.card}>{content}</div>;
}
