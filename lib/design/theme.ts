/**
 * Theme handling. Axiom is dark by default, as the UI/UX specification asks.
 * A reader who picks the light theme in Settings has the choice stored in
 * localStorage; this script applies it before the first paint so that the
 * page never flashes the wrong theme.
 */
export const THEME_STORAGE_KEY = "axiom-theme";

export type Theme = "dark" | "light";

/** The app shell's sidebar, collapsed to its icons on a laptop, is remembered the same way. */
export const SIDEBAR_STORAGE_KEY = "axiom-sidebar";

export const themeScript = `(function(){try{var d=document.documentElement;var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t==="light"){d.classList.remove("dark")}if(localStorage.getItem("${SIDEBAR_STORAGE_KEY}")==="collapsed"){d.dataset.sidebar="collapsed"}}catch(e){}})()`;
