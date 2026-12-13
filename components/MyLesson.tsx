"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";

const KEY = "axiom-lesson";
const FIRST = { href: "/courses/C0.1/L0.1.1.1", title: "Counting and place value" };

type Place = { href: string; title: string };

function read(): string {
  try {
    return localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}

function subscribe(change: () => void) {
  window.addEventListener("storage", change);
  window.addEventListener("axiom-lesson", change);
  return () => {
    window.removeEventListener("storage", change);
    window.removeEventListener("axiom-lesson", change);
  };
}

function useMyLesson(): Place {
  const raw = useSyncExternalStore(subscribe, read, () => "");
  try {
    const place = JSON.parse(raw) as Place;
    if (place.href && place.title) return place;
  } catch {}
  return FIRST;
}

/** Remembers the lesson the learner is on, so every "My lesson" link goes straight to it. */
export function RememberLesson({ href, title }: Place) {
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ href, title }));
      window.dispatchEvent(new Event("axiom-lesson"));
    } catch {}
  }, [href, title]);
  return null;
}

/** A link straight to the learner's current lesson; the first lesson until they have opened one. */
export function MyLessonLink({ className, withTitle = false }: { className?: string; withTitle?: boolean }) {
  const place = useMyLesson();
  return (
    <Link href={place.href} className={className}>
      {withTitle ? (
        <>
          My lesson: {place.title} <span className="chevron" aria-hidden="true">›</span>
        </>
      ) : (
        "My lesson"
      )}
    </Link>
  );
}
