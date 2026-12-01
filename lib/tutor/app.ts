/**
 * The app's side of the tutor: what it may see in each place, whether it is
 * available, and what the learner is told when it is not.
 */
import "server-only";
import { AiRefusal, AiTruncated, AiUnavailable, SpendLimitReached } from "@/lib/ai/call";
import { mayCall } from "@/lib/ai/budget";
import { hasAi } from "@/lib/ai/client";
import { currentSpend } from "@/lib/ai/usage";
import { findLesson, readLessonBody } from "@/lib/content/lessons";
import { db } from "@/lib/db/client";
import { capstoneState } from "@/lib/capstone/store";
import { learning, openCapstone } from "@/lib/learn/app";
import { loadProgress } from "@/lib/learn/store";
import type { LessonMaterial } from "./prompts";
import { capstoneHints, questionForTutor, type TutorScope } from "./store";
import type { TutorContext } from "./tutor";

/** Messages a learner may send the tutor in an hour: plenty for study, a stop for a runaway loop. */
export const MESSAGES_PER_HOUR = 60;

export async function tutorAvailable(now = new Date()): Promise<boolean> {
  if (!hasAi()) return false;
  const { state } = await currentSpend(db(), now);
  return mayCall("tutor", state);
}

function lessonMaterial(lessonId: string | null): LessonMaterial | null {
  const lesson = lessonId ? findLesson(lessonId) : undefined;
  return lesson ? { title: lesson.title, body: readLessonBody(lesson) } : null;
}

export type Placed = {
  context: TutorContext;
  /** The lesson the conversation sits in, if any. */
  lessonId: string | null;
  /** Ideas the learner has met, by title. */
  taught: string[];
};

/** Everything the tutor may know in this place, read fresh for each turn. */
export async function placeTutor(
  learnerId: string,
  scope: TutorScope,
  now = new Date(),
): Promise<Placed> {
  const { graph } = learning();
  const progress = await loadProgress(db(), learnerId);
  // The most recent eighty is plenty to tell what has been taught from what comes later.
  const taught = [...progress.keys()].slice(-80).map((id) => graph.concepts.get(id)?.title ?? id);

  if (scope.kind === "lesson") {
    const lesson = lessonMaterial(scope.lessonId);
    if (!lesson) throw new TutorNotFound();
    return { context: { kind: "lesson", lesson }, lessonId: scope.lessonId, taught };
  }

  if (scope.kind === "capstone") {
    // Only a capstone Learn has opened, and only while it is being written.
    const capstone = openCapstone(scope.capstoneId);
    const part = capstone?.parts.find((p) => p.id === scope.partId);
    if (!capstone || !part) throw new TutorNotFound();
    const state = await capstoneState(db(), learnerId, capstone.id, now);
    if (state.status !== "writing" && state.status !== "new") throw new TutorNotFound();
    const hints = await capstoneHints(db(), learnerId, scope);
    return {
      context: {
        kind: "question",
        question: {
          prompt: part.prompt,
          spec: part.answer,
          solution: part.solution,
          hints: [],
          mode: "reasoning",
        },
        finished: false,
        ladder: { ...hints, attempts: 0, scores: [], prerequisitesSolid: true },
        attempts: [],
        lesson: null,
        conceptTitle: capstone.title,
        capstone: capstone.title,
      },
      lessonId: null,
      taught,
    };
  }

  const q = await questionForTutor(db(), learnerId, scope.instanceId, {
    requires: (concept) =>
      graph.edges.filter((e) => e.type === "requires" && e.to === concept).map((e) => e.from),
    progress,
    now,
  });
  return {
    context: {
      kind: "question",
      question: {
        prompt: q.prompt,
        spec: q.key.answer,
        solution: q.key.solution,
        hints: q.key.hints,
        mode: q.mode,
      },
      finished: q.finished,
      ladder: q.ladder,
      attempts: q.attempts,
      lesson: lessonMaterial(q.lessonId),
      conceptTitle: graph.concepts.get(q.concept)?.title ?? q.concept,
    },
    lessonId: q.lessonId,
    taught,
  };
}

export class TutorNotFound extends Error {}

/** What the learner is told when the tutor cannot answer. */
export function tutorRefusal(e: unknown): string {
  if (e instanceof SpendLimitReached) {
    return "The tutor is paused: AI spending has reached this month's stop. You can lift the stop in Settings.";
  }
  if (e instanceof AiRefusal) {
    return "The tutor could not answer that. Try asking it another way.";
  }
  if (e instanceof AiUnavailable || e instanceof AiTruncated) {
    return "The tutor could not be reached just now. Try again in a moment.";
  }
  throw e;
}
