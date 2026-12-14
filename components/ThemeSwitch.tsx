"use client";

// One button flips between Dark (the default) and Light. The choice is kept in this
// browser only. The label comes from CSS, keyed on <html data-theme>, so it is right
// before the page hydrates.
export function ThemeSwitch() {
  function toggle() {
    const root = document.documentElement;
    const next = root.dataset.theme === "light" ? "dark" : "light";
    root.dataset.theme = next;
    root.classList.toggle("dark", next === "dark");
    try {
      localStorage.setItem("axiom-theme", next);
    } catch {
      // Storage can be unavailable; the choice still holds for this visit.
    }
  }

  return (
    <button type="button" className="theme-switch" onClick={toggle}>
      <span className="to-light">Light</span>
      <span className="to-dark">Dark</span>
      <span className="visually-hidden"> theme</span>
    </button>
  );
}
