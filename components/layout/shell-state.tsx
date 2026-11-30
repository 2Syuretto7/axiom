"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { SIDEBAR_STORAGE_KEY } from "@/lib/design/theme";

type Shell = {
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  collapsed: boolean;
  toggleCollapsed: () => void;
};

const ShellContext = createContext<Shell | null>(null);

export function useShell(): Shell {
  const shell = useContext(ShellContext);
  if (!shell) throw new Error("useShell needs a ShellProvider");
  return shell;
}

const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
const isCollapsed = () => document.documentElement.dataset.sidebar === "collapsed";

/**
 * What the app shell's parts share: whether the phone drawer and the search
 * are open, and whether the laptop sidebar is collapsed to its icons. The
 * collapsed state lives on the html element, set before the first paint, and
 * in localStorage. Ctrl K or ⌘K opens the search from anywhere.
 */
export function ShellProvider({ children }: { children: ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const collapsed = useSyncExternalStore(subscribe, isCollapsed, () => false);

  const toggleCollapsed = useCallback(() => {
    const next = !isCollapsed();
    if (next) document.documentElement.dataset.sidebar = "collapsed";
    else delete document.documentElement.dataset.sidebar;
    try {
      if (next) localStorage.setItem(SIDEBAR_STORAGE_KEY, "collapsed");
      else localStorage.removeItem(SIDEBAR_STORAGE_KEY);
    } catch {
      // Private browsing: the choice lasts for this page only.
    }
    for (const fn of listeners) fn();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setDrawerOpen(false);
        setSearchOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const value = useMemo(
    () => ({ drawerOpen, setDrawerOpen, searchOpen, setSearchOpen, collapsed, toggleCollapsed }),
    [drawerOpen, searchOpen, collapsed, toggleCollapsed],
  );
  return <ShellContext.Provider value={value}>{children}</ShellContext.Provider>;
}

const isMac = () => /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

/** "⌘K" on a Mac, "Ctrl K" elsewhere. The server, not knowing, says "Ctrl K". */
export function useSearchShortcut(): string {
  const mac = useSyncExternalStore(
    () => () => {},
    isMac,
    () => false,
  );
  return mac ? "⌘K" : "Ctrl K";
}
