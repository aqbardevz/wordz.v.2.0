"use client";

import type { MouseEvent } from "react";
import { IoVolumeHighOutline } from "react-icons/io5";
import { speak } from "@/shared/lib/speech";
import styles from "./PronounceButton.module.css";

type PronounceButtonProps = {
  word: string;
  className?: string;
};

export function PronounceButton({ word, className }: PronounceButtonProps) {
  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    // Rows/cards this sits in are often clickable/collapsible themselves.
    event.preventDefault();
    event.stopPropagation();
    speak(word);
  }

  return (
    <button
      type="button"
      className={`${styles.button} ${className ?? ""}`}
      onClick={handleClick}
      aria-label={`Pronounce "${word}"`}
    >
      <IoVolumeHighOutline />
    </button>
  );
}
