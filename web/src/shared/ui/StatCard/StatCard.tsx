import type { ReactNode } from "react";
import styles from "./StatCard.module.css";

type StatCardProps = {
  icon: ReactNode;
  label: string;
  value: number | string;
  accent: "green" | "blue" | "amber";
};

export function StatCard({ icon, label, value, accent }: StatCardProps) {
  return (
    <div className={styles.card} data-accent={accent}>
      <span className={styles.icon}>{icon}</span>
      <span className={styles.value}>{value}</span>
      <span className={styles.label}>{label}</span>
    </div>
  );
}
