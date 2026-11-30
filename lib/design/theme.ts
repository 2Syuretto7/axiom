/**
 * Theme handling. Axiom is dark by default, as the UI/UX specification asks.
 * A reader who picks the light theme in Settings has the choice stored in
 * localStorage; this script applies it before the first paint so that the
 * page never flashes the wrong theme.
 */
export const THEME_STORAGE_KEY = "axiom-theme";

export type Theme = "dark" | "light";

export const themeScript = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t==="light"){document.documentElement.classList.remove("dark")}}catch(e){}})()`;
