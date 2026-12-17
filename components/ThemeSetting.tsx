"use client";

import { useSyncExternalStore } from "react";
import { applyTheme, readTheme, THEME_EVENT, THEME_KEY, type ThemeChoice } from "./theme";

const OPTIONS: { value: ThemeChoice; label: string }[] = [
  { value: "dark", label: "Dark" },
  { value: "light", label: "Light" },
  { value: "system", label: "Match device" },
];

function subscribe(change: () => void) {
  window.addEventListener("storage", change);
  window.addEventListener(THEME_EVENT, change);
  return () => {
    window.removeEventListener("storage", change);
    window.removeEventListener(THEME_EVENT, change);
  };
}

/** A segmented setting: a radio group drawn as one row inside a hairline border. */
export function ThemeSetting() {
  const choice = useSyncExternalStore(subscribe, readTheme, () => "dark" as ThemeChoice);

  function choose(value: ThemeChoice) {
    try {
      localStorage.setItem(THEME_KEY, value);
    } catch {}
    applyTheme(value);
    window.dispatchEvent(new Event(THEME_EVENT));
  }

  return (
    <fieldset>
      <legend className="sr-only">Theme</legend>
      <div className="inline-flex flex-wrap border border-hairline">
        {OPTIONS.map((o) => (
          <label
            key={o.value}
            className={`flex h-10 cursor-pointer items-center px-5 text-small ${
              choice === o.value ? "bg-active-fill text-active-ink" : "text-ink-secondary hover:text-ink"
            }`}
          >
            <input
              type="radio"
              name="theme"
              value={o.value}
              checked={choice === o.value}
              onChange={() => choose(o.value)}
              className="sr-only"
            />
            {o.label}
          </label>
        ))}
      </div>
      <p className="mt-3 text-small text-ink-secondary">Saved on this device.</p>
    </fieldset>
  );
}
