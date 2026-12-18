"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useTutorIfAny } from "./TutorContext";

export const TUTOR_TAB_ID = "tutor-tab";
export const TUTOR_PANEL_ID = "tutor-panel";

/** A lesson page is the only page with a tutor. */
const hasTutor = (pathname: string) => /^\/courses\/[^/]+\/L[^/]+$/.test(pathname);

/** "Tutor", a text link after the page links. It opens or closes the panel. */
export function TutorTab() {
  const pathname = usePathname();
  const tutor = useTutorIfAny();
  const [late, setLate] = useState(false);

  // If no panel has mounted 2 seconds after the page loads, the tab turns unavailable.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset on each new page
    setLate(false);
    const timer = setTimeout(() => setLate(true), 2000);
    return () => clearTimeout(timer);
  }, [pathname]);

  if (!tutor || !hasTutor(pathname)) return null;
  const { open, toggle, hostLessonId } = tutor;
  const unavailable = late && hostLessonId === null;
  const current = open && hostLessonId !== null;

  return (
    <button
      type="button"
      id={TUTOR_TAB_ID}
      onClick={() => {
        if (!unavailable) toggle();
      }}
      aria-expanded={current}
      aria-controls={TUTOR_PANEL_ID}
      aria-disabled={unavailable || undefined}
      className={`text-small underline-offset-4 ${
        unavailable ? "cursor-default text-disabled" : current ? "text-ink" : "text-link hover:underline"
      }`}
    >
      Tutor
    </button>
  );
}
