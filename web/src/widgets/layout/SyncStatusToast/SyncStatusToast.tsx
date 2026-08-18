"use client";

import { IoCloseOutline, IoRefreshOutline } from "react-icons/io5";
import { dismissSyncFailure, retrySyncFailure, useSyncFailures } from "@/entities/srs";
import styles from "./SyncStatusToast.module.css";

export function SyncStatusToast() {
  const failures = useSyncFailures();

  if (failures.length === 0) return null;

  return (
    <div className={styles.stack} role="status">
      {failures.map((failure) => (
        <div key={failure.id} className={styles.toast}>
          <span className={styles.message}>{failure.message}</span>
          <button
            type="button"
            className={styles.retryButton}
            onClick={() => retrySyncFailure(failure.id)}
            aria-label="Retry"
          >
            <IoRefreshOutline />
            Retry
          </button>
          <button
            type="button"
            className={styles.dismissButton}
            onClick={() => dismissSyncFailure(failure.id)}
            aria-label="Dismiss"
          >
            <IoCloseOutline />
          </button>
        </div>
      ))}
    </div>
  );
}
