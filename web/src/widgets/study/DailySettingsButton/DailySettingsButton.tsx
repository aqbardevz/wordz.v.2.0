"use client";

import { useState } from "react";
import { IoSettingsOutline } from "react-icons/io5";
import { Modal } from "@/shared/ui/Modal";
import { DailyLimitControl } from "@/widgets/study/DailyLimitControl";
import styles from "./DailySettingsButton.module.css";

export function DailySettingsButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className={styles.button}
        onClick={() => setOpen(true)}
        aria-label="Study settings"
      >
        <IoSettingsOutline />
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Study settings">
        <DailyLimitControl />
      </Modal>
    </>
  );
}
