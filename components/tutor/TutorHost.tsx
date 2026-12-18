"use client";

import { useEffect } from "react";
import { TutorPanel } from "./TutorPanel";
import { useTutor } from "./TutorContext";

/** A speech bubble, drawn like the other line icons: 1.5 px stroke, square caps, currentColor. */
const ASK_ICON =
  '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" aria-hidden="true" focusable="false"><path d="M2.5 3h11v7.5H7L4 13v-2.5H2.5z" stroke-linejoin="miter"/><path d="M5.5 6.75h5"/></svg>';

/**
 * The tutor on a lesson page: it mounts the panel when open, and gives each exercise of the
 * lesson an "Ask the tutor" icon, which makes that question the active one.
 */
export function TutorHost({ lessonId, questions }: { lessonId: string; questions: number[] }) {
  const { registerHost, open, active, setActive } = useTutor();

  useEffect(() => {
    registerHost(lessonId);
    return () => registerHost(null);
  }, [lessonId, registerHost]);

  // The exercises are the numbered items under the "Exercises" heading.
  useEffect(() => {
    const body = document.querySelector(".lesson-body");
    if (!body) return;
    const headings = Array.from(body.querySelectorAll("h2"));
    const start = headings.find((h) => h.textContent?.trim() === "Exercises");
    if (!start) return;
    const end = headings[headings.indexOf(start) + 1] ?? null;
    const inside = (el: Element) =>
      Boolean(start.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING) &&
      (!end || Boolean(end.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_PRECEDING));
    const total = questions.length;
    const added: HTMLElement[] = [];
    for (const ol of Array.from(body.querySelectorAll("ol")).filter((o) => inside(o) && !o.closest("li"))) {
      const first = Number(ol.getAttribute("start") ?? "1");
      Array.from(ol.children).forEach((li, i) => {
        const number = first + i;
        if (!questions.includes(number)) return;
        // A small icon at the end of the question's text: an icon to look at, not a button.
        const button = document.createElement("button");
        button.type = "button";
        button.className = "tutor-ask-question";
        button.innerHTML = ASK_ICON;
        button.title = "Ask the tutor";
        button.setAttribute("aria-label", `Ask the tutor about question ${number}`);
        button.addEventListener("click", () =>
          setActive(
            { scope: { kind: "question", lessonId, questionId: `ex-${number}` }, label: `Question ${number} of ${total}` },
            { open: true },
          ),
        );
        const lastText = li.querySelector(":scope > p:last-of-type") ?? li;
        lastText.append(" ", button);
        added.push(button);
      });
    }
    return () => added.forEach((b) => b.remove());
  }, [lessonId, questions, setActive]);

  if (!open || !active || active.scope.lessonId !== lessonId) return null;
  const key = active.scope.kind === "lesson" ? "lesson" : active.scope.questionId;
  return <TutorPanel key={key} active={active} />;
}
