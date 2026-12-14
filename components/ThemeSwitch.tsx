"use client";

import { useSyncExternalStore } from "react";

const THEMES = [
  { value: "dark", label: "Dark" },
  { value: "light", label: "Light" },
  { value: "sepia", label: "Sepia" },
] as const;

type Theme = (typeof THEMES)[number]["value"];

function current(): Theme {
  const theme = document.documentElement.dataset.theme;
  return theme === "light" || theme === "sepia" ? theme : "dark";
}

function subscribe(change: () => void) {
  const observer = new MutationObserver(change);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

export function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.classList.toggle("dark", theme === "dark");
  root.classList.toggle("sepia", theme === "sepia");
}

// Dark is the default. The choice is kept in this browser only.
export function ThemeSwitch() {
  const theme = useSyncExternalStore(subscribe, current, () => "dark" as Theme);

  function choose(next: Theme) {
    applyTheme(next);
    try {
      localStorage.setItem("axiom-theme", next);
    } catch {
      // Storage can be unavailable; the choice still holds for this visit.
    }
  }

  return (
    <div className="theme-switch" role="group" aria-label="Theme">
      {THEMES.map((t) => (
        <button
          key={t.value}
          type="button"
          className="theme-option"
          data-value={t.value}
          aria-pressed={theme === t.value}
          onClick={() => choose(t.value)}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
