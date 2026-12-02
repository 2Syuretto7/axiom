"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

type Shell = {
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
};

const ShellContext = createContext<Shell | null>(null);

export function useShell(): Shell {
  const shell = useContext(ShellContext);
  if (!shell) throw new Error("useShell needs a ShellProvider");
  return shell;
}

/**
 * What the top bar's parts share: whether the phone menu and the search are
 * open. Ctrl K or ⌘K opens the search from anywhere.
 */
export function ShellProvider({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setMenuOpen(false);
        setSearchOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const value = useMemo(
    () => ({ menuOpen, setMenuOpen, searchOpen, setSearchOpen }),
    [menuOpen, searchOpen],
  );
  return <ShellContext.Provider value={value}>{children}</ShellContext.Provider>;
}
