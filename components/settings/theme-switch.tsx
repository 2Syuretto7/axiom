"use client";

import { useSyncExternalStore } from "react";
import { THEME_STORAGE_KEY, type Theme } from "@/lib/design/theme";
import { cn } from "@/lib/cn";

const listeners = new Set<() => void>();

function current(): Theme {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function apply(theme: Theme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage can be unavailable in private modes; the choice lasts the visit.
  }
  listeners.forEach((l) => l());
}

/** Dark (the default) or light, saved on this device. */
export function ThemeSwitch() {
  const theme = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    current,
    () => "dark" as Theme,
  );

  return (
    <div role="radiogroup" aria-label="Theme" className="inline-flex border border-line">
      {(["dark", "light"] as const).map((option) => (
        <button
          key={option}
          type="button"
          role="radio"
          aria-checked={theme === option}
          onClick={() => apply(option)}
          className={cn(
            "h-10 px-5 text-small capitalize",
            theme === option ? "bg-active-fill text-active" : "text-fg-secondary hover:text-fg",
          )}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
