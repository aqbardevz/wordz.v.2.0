"use client";

import { useSyncExternalStore } from "react";
import { IoMoonOutline, IoSunnyOutline } from "react-icons/io5";
import { getServerTheme, getTheme, setTheme, subscribe } from "./themeStore";
import styles from "./ThemeToggle.module.css";

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getTheme, getServerTheme);

  function toggle() {
    setTheme(theme === "dark" ? "light" : "dark");
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className={styles.toggle}
      aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
    >
      {theme === "dark" ? <IoSunnyOutline /> : <IoMoonOutline />}
    </button>
  );
}
