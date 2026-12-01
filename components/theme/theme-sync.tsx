"use client";

import { useEffect } from "react";
import { palette } from "@/lib/design/palette";
import { LIGHT_QUERY, resolveTheme, THEME_STORAGE_KEY } from "@/lib/design/theme";

/** Every listener for a change of theme choice, in this tab. */
export const themeListeners = new Set<() => void>();

/** The reader's stored choice: dark (the default), light, or match the device. */
export function storedTheme(): string | null {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    return null;
  }
}

/** Shows the theme the choice resolves to, and tints the browser's own chrome to match. */
export function applyTheme() {
  const light = resolveTheme(storedTheme(), matchMedia(LIGHT_QUERY).matches) === "light";
  document.documentElement.classList.toggle("dark", !light);
  for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
    meta.setAttribute("content", light ? palette.white : palette.gray900);
  }
  themeListeners.forEach((l) => l());
}

/**
 * Keeps the theme in step after the first paint: with the device while
 * matching it, and with a choice made in another tab.
 */
export function ThemeSync() {
  useEffect(() => {
    applyTheme();
    const device = matchMedia(LIGHT_QUERY);
    const onStorage = (e: StorageEvent) => {
      if (e.key === THEME_STORAGE_KEY) applyTheme();
    };
    device.addEventListener("change", applyTheme);
    window.addEventListener("storage", onStorage);
    return () => {
      device.removeEventListener("change", applyTheme);
      window.removeEventListener("storage", onStorage);
    };
  }, []);
  return null;
}
