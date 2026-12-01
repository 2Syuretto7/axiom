"use client";

import { TutorDock } from "@/components/tutor/tutor-dock";
import { activateQuestion, useActiveQuestion } from "./active-question";

/**
 * The one tutor on a page of questions. It talks about the question the
 * learner last turned to, with hints only until that question is finished.
 * On a lesson, before any question is touched, it talks about the lesson;
 * on a review, about the first question still to do.
 */
export function PageTutor({
  lessonId,
  firstOpen,
}: {
  /** On a lesson page: the lesson, for talking about the reading. */
  lessonId?: string;
  /** On a review: the first question still to do. */
  firstOpen?: string;
}) {
  const question = useActiveQuestion(firstOpen);
  if (question) {
    return (
      <TutorDock
        key={question.instanceId}
        scope={{ kind: "question", instanceId: question.instanceId }}
        finished={question.finished}
        attempts={question.attempts}
        questionLabel={question.label}
        aside={
          lessonId ? (
            <button
              type="button"
              onClick={() => activateQuestion(null)}
              className="text-small text-fg-secondary underline-offset-4 hover:text-fg hover:underline"
            >
              Talk about the lesson instead
            </button>
          ) : null
        }
      />
    );
  }
  if (lessonId) return <TutorDock key="lesson" scope={{ kind: "lesson", lessonId }} />;
  return null;
}
