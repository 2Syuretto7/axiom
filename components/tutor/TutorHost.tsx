"use client";

import { useEffect } from "react";
import { TutorPanel } from "./TutorPanel";
import { useTutor } from "./TutorContext";

/**
 * The tutor on a lesson page: it mounts the panel when open, and gives each exercise of the
 * lesson an "Ask the tutor" button, which makes that question the active one.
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
        const button = document.createElement("button");
        button.type = "button";
        button.className = "tutor-ask-question";
        button.textContent = "Ask the tutor";
        button.setAttribute("aria-label", `Ask the tutor about question ${number}`);
        button.addEventListener("click", () =>
          setActive(
            { scope: { kind: "question", lessonId, questionId: `ex-${number}` }, label: `Question ${number} of ${total}` },
            { open: true },
          ),
        );
        li.append(button);
        added.push(button);
      });
    }
    return () => added.forEach((b) => b.remove());
  }, [lessonId, questions, setActive]);

  if (!open || !active || active.scope.lessonId !== lessonId) return null;
  const key = active.scope.kind === "lesson" ? "lesson" : active.scope.questionId;
  return <TutorPanel key={key} active={active} />;
}
