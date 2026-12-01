"use client";

import { useSyncExternalStore } from "react";
import { applyTheme, storedTheme, themeListeners } from "@/components/theme/theme-sync";
import { THEME_STORAGE_KEY, type Theme } from "@/lib/design/theme";
import { cn } from "@/lib/cn";

const OPTIONS: Array<{ value: Theme; label: string }> = [
  { value: "dark", label: "Dark" },
  { value: "light", label: "Light" },
  { value: "system", label: "Match device" },
];

function current(): Theme {
  const stored = storedTheme();
  return stored === "light" || stored === "system" ? stored : "dark";
}

function choose(theme: Theme) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage can be unavailable in private modes; the choice lasts the visit.
    document.documentElement.classList.toggle("dark", theme !== "light");
    themeListeners.forEach((l) => l());
    return;
  }
  applyTheme();
}

/** Dark (the default), light, or whatever the device is set to, saved on this device. */
export function ThemeSwitch() {
  const theme = useSyncExternalStore(
    (l) => {
      themeListeners.add(l);
      return () => themeListeners.delete(l);
    },
    current,
    () => "dark" as Theme,
  );

  return (
    <div className="space-y-3">
      <div
        role="radiogroup"
        aria-label="Theme"
        className="inline-flex flex-wrap border border-line"
      >
        {OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={theme === option.value}
            onClick={() => choose(option.value)}
            className={cn(
              "h-10 px-5 text-small",
              theme === option.value
                ? "bg-active-fill text-active"
                : "text-fg-secondary hover:text-fg",
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
      <p className="text-small text-fg-secondary">
        {theme === "system"
          ? "Axiom follows your device's light or dark setting, and changes when it does."
          : "Saved on this device."}
      </p>
    </div>
  );
}
