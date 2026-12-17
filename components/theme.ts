// Dark (the default), Light or Match device, kept in this browser. The inline script in the root
// layout applies the choice before first paint; ThemeWatcher keeps it right afterwards.

export type ThemeChoice = "dark" | "light" | "system";
export const THEME_KEY = "axiom-theme";
export const THEME_EVENT = "axiom-theme";

export const themeScript = `(function(){try{var t=localStorage.getItem("${THEME_KEY}");if(t==="light"||(t==="system"&&matchMedia("(prefers-color-scheme: light)").matches)){document.documentElement.classList.remove("dark");var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content","#FFFFFF")}}catch(e){}})()`;

export function readTheme(): ThemeChoice {
  try {
    const t = localStorage.getItem(THEME_KEY);
    return t === "light" || t === "system" ? t : "dark";
  } catch {
    return "dark";
  }
}

export function applyTheme(choice: ThemeChoice) {
  const light = choice === "light" || (choice === "system" && matchMedia("(prefers-color-scheme: light)").matches);
  document.documentElement.classList.toggle("dark", !light);
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", light ? "#FFFFFF" : "#0D0D0D"));
}
