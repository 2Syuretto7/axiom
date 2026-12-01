"use server";

import { notFound, redirect } from "next/navigation";
import { answerSchema, type CheckResult } from "@/lib/assess/answers";
import { checkAnswer } from "@/lib/assess/check";
import { requireLearnerId } from "@/lib/auth/session";
import { findLesson } from "@/lib/content/lessons";
import { db } from "@/lib/db/client";
import { isOpenLesson, learning } from "@/lib/learn/app";
import { decide } from "@/lib/learn/engine";
import {
  createPracticeSet,
  lessonStatus,
  loadSnapshot,
  NotAllowed,
  NotFound,
  openSet,
  recordDecision,
  revealHint,
  revealSolution,
  saveTimeZone,
  startLesson,
  submitAnswer,
} from "@/lib/learn/store";
import { renderMarkdown } from "@/lib/math/markdown";

/**
 * The Learn button: decides what comes next, records why, and goes there.
 */
export async function learn(form: FormData) {
  const learnerId = await requireLearnerId();
  await saveTimeZone(db(), learnerId, form.get("tz"));
  const { graph, itemsByConcept } = learning();
  const now = new Date();
  const decision = decide(graph, await loadSnapshot(db(), learnerId, now));
  await recordDecision(db(), learnerId, decision, now);

  switch (decision.action) {
    case "resume":
      return decision.kind === "practice"
        ? redirect(`/practice/${decision.setId}`)
        : redirect(`/lessons/${decision.lessonId}`);
    case "review": {
      const setId = await createPracticeSet(
        db(),
        learnerId,
        {
          context: "review",
          purpose: decision.purpose,
          lessonId: null,
          conceptIds: decision.conceptIds,
        },
        { itemsByConcept, typical: graph.typical },
        now,
      );
      return redirect(setId ? `/practice/${setId}` : "/");
    }
    case "lesson": {
      const lesson = findLesson(decision.lessonId);
      if (!lesson) return redirect("/");
      await startLesson(db(), learnerId, lesson, now);
      const from = decision.previousLessonId;
      return redirect(
        from ? `/lessons/${lesson.id}?from=${encodeURIComponent(from)}` : `/lessons/${lesson.id}`,
      );
    }
    case "rest":
      return redirect("/");
  }
}

/** The button at the end of a lesson: its practice set, or more practice once it is done. */
export async function startPractice(form: FormData) {
  const learnerId = await requireLearnerId();
  const lessonId = String(form.get("lessonId") ?? "");
  const lesson = findLesson(lessonId);
  if (!lesson || !isOpenLesson(lessonId)) notFound();

  const open = await openSet(db(), learnerId);
  if (open && open.lessonId === lessonId) redirect(`/practice/${open.id}`);

  const { graph, itemsByConcept } = learning();
  const done = (await lessonStatus(db(), learnerId, lessonId)) === "completed";
  if (!done) await startLesson(db(), learnerId, lesson);
  const setId = await createPracticeSet(
    db(),
    learnerId,
    done
      ? { context: "review", purpose: "deepen", lessonId: null, conceptIds: lesson.teaches }
      : { context: "lesson", purpose: "lesson", lessonId, conceptIds: lesson.teaches },
    { itemsByConcept, typical: graph.typical },
  );
  redirect(setId ? `/practice/${setId}` : `/lessons/${lessonId}`);
}

export type PracticeOutcome =
  | {
      ok: true;
      result: CheckResult;
      solved: boolean;
      solutionHtml: string | null;
      setFinished: boolean;
    }
  | { ok: false; message: string };

const FINISHED = "This question is already finished. Go on to the next one.";

function refusal(e: unknown): { ok: false; message: string } {
  if (e instanceof NotFound)
    return { ok: false, message: "This question is not part of your practice." };
  if (e instanceof NotAllowed) return { ok: false, message: FINISHED };
  throw e;
}

export async function answerPracticeItem(
  instanceId: string,
  raw: unknown,
  durationMs: number | null,
): Promise<PracticeOutcome> {
  const learnerId = await requireLearnerId();
  const answer = answerSchema.parse(raw);
  try {
    const r = await submitAnswer(db(), learnerId, instanceId, answer, durationMs, {
      check: checkAnswer,
      typical: learning().graph.typical,
    });
    return {
      ok: true,
      result: r.result,
      solved: r.solved,
      solutionHtml: r.solution ? renderMarkdown(r.solution) : null,
      setFinished: r.setFinished,
    };
  } catch (e) {
    return refusal(e);
  }
}

export async function showPracticeHint(
  instanceId: string,
): Promise<{ ok: true; hintsHtml: string[] } | { ok: false; message: string }> {
  const learnerId = await requireLearnerId();
  try {
    const hints = await revealHint(db(), learnerId, instanceId);
    return { ok: true, hintsHtml: hints.map((h) => renderMarkdown(h)) };
  } catch (e) {
    return refusal(e);
  }
}

export async function showPracticeSolution(
  instanceId: string,
): Promise<
  { ok: true; solutionHtml: string; setFinished: boolean } | { ok: false; message: string }
> {
  const learnerId = await requireLearnerId();
  try {
    const r = await revealSolution(db(), learnerId, instanceId);
    return { ok: true, solutionHtml: renderMarkdown(r.solution), setFinished: r.setFinished };
  } catch (e) {
    if (e instanceof NotAllowed)
      return { ok: false, message: "Answer once first; then the solution is yours." };
    return refusal(e);
  }
}
