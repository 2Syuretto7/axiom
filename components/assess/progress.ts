"use client";

import { useEffect, useState } from "react";
import { call, type Progress } from "./api";

// A course's quiz and exam records, fetched once per page and shared by every part that shows them.

const cache = new Map<string, Promise<Progress | null>>();

function load(course: string) {
  let p = cache.get(course);
  if (!p) {
    p = call<Progress>(`/api/assess/progress?course=${encodeURIComponent(course)}`).catch(() => null);
    cache.set(course, p);
  }
  return p;
}

/** After a quiz or exam is handed in, the next page that asks fetches afresh. */
export function forgetProgress(course: string) {
  cache.delete(course);
}

/** undefined while loading; null when records cannot be read (signed out, or no database). */
export function useProgress(course: string): Progress | null | undefined {
  const [state, setState] = useState<{ course: string; value: Progress | null } | null>(null);
  useEffect(() => {
    let live = true;
    load(course).then((value) => {
      if (live) setState({ course, value });
    });
    return () => {
      live = false;
    };
  }, [course]);
  return state?.course === course ? state.value : undefined;
}
