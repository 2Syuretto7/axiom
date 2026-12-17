"use client";

import { useEffect, useSyncExternalStore } from "react";

// The lesson the learner is on, remembered in this browser, so "Lesson" always opens it.

const KEY = "axiom-lesson";
const EVENT = "axiom-lesson";
export const FIRST_LESSON = { href: "/courses/C0.1/L0.1.1.1", title: "Counting and place value" };

export type Place = { href: string; title: string };

function read(): string {
  try {
    return localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}

function subscribe(change: () => void) {
  window.addEventListener("storage", change);
  window.addEventListener(EVENT, change);
  return () => {
    window.removeEventListener("storage", change);
    window.removeEventListener(EVENT, change);
  };
}

/** The remembered place, or null before the browser has been read or when nothing is kept. */
export function useStoredLesson(): Place | null {
  const raw = useSyncExternalStore(subscribe, read, () => "");
  try {
    const place = JSON.parse(raw) as Place;
    if (place.href && place.title) return place;
  } catch {}
  return null;
}

export function useMyLesson(): Place {
  return useStoredLesson() ?? FIRST_LESSON;
}

export function forgetLesson() {
  try {
    localStorage.removeItem(KEY);
    window.dispatchEvent(new Event(EVENT));
  } catch {}
}

/** Remembers the lesson the learner is on. */
export function RememberLesson({ href, title }: Place) {
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ href, title }));
      window.dispatchEvent(new Event(EVENT));
    } catch {}
  }, [href, title]);
  return null;
}
