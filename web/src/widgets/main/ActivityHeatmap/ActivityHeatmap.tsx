"use client";

import type { CSSProperties } from "react";
import { IoCalendarOutline } from "react-icons/io5";
import { type ActivityDay, useActivity } from "@/entities/progress";
import styles from "./ActivityHeatmap.module.css";

const WEEK_LENGTH = 7;
const LEGEND_LEVELS = [0, 1, 2, 3, 4];

export function ActivityHeatmap() {
  const days = useActivity();
  const firstWeekday = days.length > 0 ? new Date(days[0].date).getDay() : 0;
  const paddedDays: (ActivityDay | null)[] = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...days,
  ];
  const activeDays = days.filter((day) => day.level > 0).length;
  const weekCount = Math.ceil(paddedDays.length / WEEK_LENGTH);
  const gridStyle = { "--week-count": weekCount } as CSSProperties;

  return (
    <div className={styles.card}>
      <p className={styles.heading}>
        <IoCalendarOutline className={styles.headingIcon} />
        {activeDays} active days in the last 3 months
      </p>

      <div className={styles.grid} style={gridStyle}>
        {paddedDays.map((day, index) =>
          day ? (
            <span
              key={day.date}
              className={styles.cell}
              data-level={day.level}
              title={day.date}
            />
          ) : (
            <span key={`pad-${index}`} className={styles.cell} data-level="empty" />
          ),
        )}
      </div>

      <div className={styles.legend}>
        <span>Less</span>
        {LEGEND_LEVELS.map((level) => (
          <span
            key={level}
            className={`${styles.cell} ${styles.legendSwatch}`}
            data-level={level}
          />
        ))}
        <span>More</span>
      </div>
    </div>
  );
}
