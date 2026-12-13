"use client";

// Dark is the default. The choice is kept in this browser only. The label shown is
// chosen by CSS from the class on <html>, so nothing has to be read before paint.
export function ThemeSwitch() {
  function toggle() {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("axiom-theme", next ? "dark" : "light");
    } catch {
      // Storage can be unavailable; the switch still works for this visit.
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
