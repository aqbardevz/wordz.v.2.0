import type { ReactNode } from "react";
import styles from "./CardsGrid.module.css";

type CardsGridProps = {
  children: ReactNode;
};

export function CardsGrid({ children }: CardsGridProps) {
  return <div className={styles.grid}>{children}</div>;
}
