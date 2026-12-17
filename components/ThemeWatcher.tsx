"use client";

import { useEffect } from "react";
import { applyTheme, readTheme, THEME_EVENT, THEME_KEY } from "./theme";

/** Follows the device while matching it, and a choice made in another tab. */
export function ThemeWatcher() {
  useEffect(() => {
    const media = matchMedia("(prefers-color-scheme: light)");
    const sync = () => applyTheme(readTheme());
    sync();

    const onStorage = (e: StorageEvent) => {
      if (e.key === THEME_KEY) sync();
    };
    media.addEventListener("change", sync);
    window.addEventListener("storage", onStorage);
    window.addEventListener(THEME_EVENT, sync);
    return () => {
      media.removeEventListener("change", sync);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(THEME_EVENT, sync);
    };
  }, []);
  return null;
}
