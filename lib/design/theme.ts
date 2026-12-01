/**
 * Theme handling. Axiom is dark by default, as the UI/UX specification asks.
 * A reader can pick the light theme in Settings, or let Axiom match the
 * device's own setting; the choice is stored in localStorage, and this
 * script applies it before the first paint so that the page never flashes
 * the wrong theme. While matching the device, components/theme-sync.tsx
 * follows the device as it changes.
 */
export const THEME_STORAGE_KEY = "axiom-theme";

/** What the reader chose. */
export type Theme = "dark" | "light" | "system";

/** The device asks for a light theme. */
export const LIGHT_QUERY = "(prefers-color-scheme: light)";

/** The theme to show for a choice, given whether the device prefers light. */
export const resolveTheme = (choice: string | null, deviceLight: boolean): "dark" | "light" =>
  choice === "light" || (choice === "system" && deviceLight) ? "light" : "dark";

/** The app shell's sidebar, collapsed to its icons on a laptop, is remembered the same way. */
export const SIDEBAR_STORAGE_KEY = "axiom-sidebar";

export const themeScript = `(function(){try{var d=document.documentElement;var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t==="light"||(t==="system"&&matchMedia("${LIGHT_QUERY}").matches)){d.classList.remove("dark")}if(localStorage.getItem("${SIDEBAR_STORAGE_KEY}")==="collapsed"){d.dataset.sidebar="collapsed"}}catch(e){}})()`;
