"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { Scope } from "./conversation";

// The tutor's shared state: whether the panel is open (kept for the visit), which place it is
// about, and whether a page has mounted a panel at all.

const OPEN_KEY = "axiom.tutor.open";
const placeKeyFor = (lessonId: string) => `axiom.tutor.place.${lessonId}`;

export type Active = { scope: Scope; label: string | null };

type TutorContextValue = {
  open: boolean;
  /** Opened just now by a press (not restored on a new page): entrance and focus. */
  justOpened: boolean;
  setOpen: (open: boolean, opts?: { focus?: boolean }) => void;
  toggle: () => void;
  focusToken: number;
  hostLessonId: string | null;
  registerHost: (lessonId: string | null) => void;
  active: Active | null;
  setActive: (active: Active, opts?: { open?: boolean }) => void;
};

const TutorCtx = createContext<TutorContextValue | null>(null);

export function useTutor() {
  const ctx = useContext(TutorCtx);
  if (!ctx) throw new Error("useTutor outside TutorProvider");
  return ctx;
}

/** The tutor's state, or null on a page outside the provider (sign-in, not found). */
export const useTutorIfAny = () => useContext(TutorCtx);

export function TutorProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpenState] = useState(false);
  const [justOpened, setJustOpened] = useState(false);
  const [focusToken, setFocusToken] = useState(0);
  const [hostLessonId, setHost] = useState<string | null>(null);
  const [active, setActiveState] = useState<Active | null>(null);
  const restored = useRef(false);

  useEffect(() => {
    if (restored.current) return;
    restored.current = true;
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- restoring the visit's state after hydration
      if (sessionStorage.getItem(OPEN_KEY) === "1") setOpenState(true);
    } catch {
      // Storage may be unavailable.
    }
  }, []);

  useEffect(() => {
    const show = open && hostLessonId !== null;
    if (show) document.documentElement.dataset.tutor = "open";
    else delete document.documentElement.dataset.tutor;
  }, [open, hostLessonId]);

  const setOpen = useCallback((next: boolean, opts?: { focus?: boolean }) => {
    setOpenState(next);
    setJustOpened(next);
    if (next && opts?.focus !== false) setFocusToken((t) => t + 1);
    try {
      if (next) sessionStorage.setItem(OPEN_KEY, "1");
      else sessionStorage.removeItem(OPEN_KEY);
    } catch {
      // Storage may be unavailable.
    }
  }, []);

  const toggle = useCallback(() => setOpen(!open), [open, setOpen]);

  const registerHost = useCallback((lessonId: string | null) => {
    setHost(lessonId);
    setJustOpened(false);
    if (!lessonId) {
      setActiveState(null);
      return;
    }
    let restoredActive: Active | null = null;
    try {
      const raw = sessionStorage.getItem(placeKeyFor(lessonId));
      if (raw) restoredActive = JSON.parse(raw) as Active;
    } catch {
      restoredActive = null;
    }
    setActiveState(restoredActive?.scope?.lessonId === lessonId ? restoredActive : { scope: { kind: "lesson", lessonId }, label: null });
  }, []);

  const setActive = useCallback(
    (next: Active, opts?: { open?: boolean }) => {
      setActiveState(next);
      try {
        sessionStorage.setItem(placeKeyFor(next.scope.lessonId), JSON.stringify(next));
      } catch {
        // Storage may be unavailable.
      }
      if (opts?.open) setOpen(true);
    },
    [setOpen],
  );

  const value = useMemo(
    () => ({ open, justOpened, setOpen, toggle, focusToken, hostLessonId, registerHost, active, setActive }),
    [open, justOpened, setOpen, toggle, focusToken, hostLessonId, registerHost, active, setActive],
  );
  return <TutorCtx.Provider value={value}>{children}</TutorCtx.Provider>;
}
