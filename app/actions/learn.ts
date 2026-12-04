"use server";

import { redirect } from "next/navigation";
import { aiClient } from "@/lib/ai/client";
import { answerSchema, type CheckResult, type WrittenSpec } from "@/lib/assess/answers";
import { exactMark } from "@/lib/assess/check";
import {
  gradeAppeal,
  gradeWritten,
  MAX_GRADINGS,
  storedGrading,
  toCheckResult,
  type StoredGrading,
} from "@/lib/assess/grade";
import { requireLearnerId } from "@/lib/auth/session";
import { findLesson, inLessonOrder } from "@/lib/content/lessons";
import { db } from "@/lib/db/client";
import { gradingAvailable, isOpenLesson, learning, practiceItems } from "@/lib/learn/app";
import { decide } from "@/lib/learn/engine";
import {
  createPracticeSet,
  lessonStatus,
  loadSnapshot,
  NotAllowed,
  NotFound,
  NotStarted,
  openSet,
  peekItem,
  readSet,
  recordAppeal,
  reopenLessonSet,
  recordDecision,
  reportProblem,
  revealHint,
  revealSolution,
  saveTimeZone,
  startItem,
  startLesson,
  submitAnswer,
  type Timing,
} from "@/lib/learn/store";
import { toPublicItem, type PublicItem } from "@/lib/assess/public-item";
import { settledItems } from "@/lib/learn/settle";
import { renderMarkdown } from "@/lib/math/markdown";
import { gradingRefusal } from "./grading";

/**
 * The Learn button: decides what comes next, records why, and goes there.
 */
export async function learn(form: FormData) {
  const learnerId = await requireLearnerId();
  await saveTimeZone(db(), learnerId, form.get("tz"));
  const { graph } = learning();
  const now = new Date();
  const snapshot = await loadSnapshot(db(), learnerId, now);
  const decision = decide(graph, snapshot);
  await recordDecision(db(), learnerId, decision, now);

  switch (decision.action) {
    case "resume": {
      // A lesson's questions live on the lesson page, among its sections.
      if (decision.kind === "practice") {
        const lessonId = snapshot.openSet?.id === decision.setId ? snapshot.openSet.lessonId : null;
        return redirect(lessonId ? `/lessons/${lessonId}` : `/practice/${decision.setId}`);
      }
      const lesson = findLesson(decision.lessonId);
      if (lesson && isOpenLesson(lesson.id)) await startLessonSet(learnerId, lesson, now);
      return redirect(`/lessons/${decision.lessonId}`);
    }
    case "review": {
      // More practice sits on the page of the lesson that teaches it, among its
      // sections and after three spaced review questions, never on a page of its own.
      const lesson = findLesson(decision.lessonId);
      if (!lesson) return redirect("/");
      await createPracticeSet(
        db(),
        learnerId,
        {
          context: "review",
          purpose: decision.purpose,
          lessonId: lesson.id,
          conceptIds: decision.conceptIds,
          reviewsBesides: lesson.teaches,
        },
        { itemsByConcept: practiceItems(), typical: graph.typical },
        now,
      );
      return redirect(`/lessons/${lesson.id}`);
    }
    case "lesson": {
      const lesson = findLesson(decision.lessonId);
      if (!lesson) return redirect("/");
      // The questions are ready on the page, each after the section it asks about.
      await startLessonSet(learnerId, lesson, now);
      const from = decision.previousLessonId;
      return redirect(
        from ? `/lessons/${lesson.id}?from=${encodeURIComponent(from)}` : `/lessons/${lesson.id}`,
      );
    }
    case "milestone":
      return redirect(`/capstones/${decision.capstoneId}`);
    case "rest":
      return redirect("/");
  }
}

/**
 * A lesson's questions: its practice set, served as written while the lesson
 * is being learnt, or a fresh set to deepen it once it is done. Either way it
 * belongs to the lesson, so its questions appear among the lesson's sections,
 * after three spaced review questions at the top of the page. An Incomplete
 * lesson picks up its own set where it was left, answers kept.
 */
async function startLessonSet(
  learnerId: string,
  lesson: { id: string; version: number; teaches: string[] },
  now = new Date(),
): Promise<string | null> {
  const done = (await lessonStatus(db(), learnerId, lesson.id)) === "completed";
  if (!done) {
    await startLesson(db(), learnerId, lesson, now);
    const kept = await reopenLessonSet(
      db(),
      learnerId,
      lesson.id,
      { itemsByConcept: practiceItems() },
      now,
    );
    if (kept) return kept;
  }
  return createPracticeSet(
    db(),
    learnerId,
    {
      ...(done
        ? { context: "review", purpose: "deepen" }
        : { context: "lesson", purpose: "lesson" }),
      lessonId: lesson.id,
      conceptIds: lesson.teaches,
      // Three spaced review questions on earlier ideas open the lesson's questions.
      reviewsBesides: lesson.teaches,
    },
    { itemsByConcept: practiceItems(), typical: learning().graph.typical },
    now,
  );
}

/**
 * "Start the questions" or "Practise again" on a lesson page. The page then
 * refreshes in place, so the reader keeps their place in the lesson.
 */
export async function practiseLesson(
  lessonId: string,
): Promise<{ ok: true; first: string | null; review: boolean } | { ok: false; message: string }> {
  const learnerId = await requireLearnerId();
  const lesson = findLesson(String(lessonId));
  if (!lesson || !isOpenLesson(lesson.id))
    return { ok: false, message: "This lesson has no practice yet." };
  const open = await openSet(db(), learnerId);
  const setId =
    open && open.lessonId === lesson.id ? open.id : await startLessonSet(learnerId, lesson);
  if (!setId)
    return { ok: false, message: "There is nothing to practise here just now. Try again later." };
  // The first question a reader meets, a spaced review if there is one, for the page to go to.
  const set = await readSet(db(), learnerId, setId);
  const ordered = set ? inLessonOrder(lesson, set.items) : null;
  const settled = set ? settledItems(set, set.items) : null;
  const first = ordered
    ? [...ordered.reviews, ...ordered.own].find((i) => !settled?.get(i.instanceId))
    : null;
  return {
    ok: true,
    first: first?.instanceId ?? null,
    review: Boolean(first && ordered?.reviews.includes(first)),
  };
}

export type PracticeOutcome =
  | {
      ok: true;
      result: CheckResult;
      solved: boolean;
      solutionHtml: string | null;
      setFinished: boolean;
      /** A quick question's first answer: how long it took from Start. */
      timing: Timing | null;
    }
  | {
      ok: false;
      message: string;
      /** The answer cannot be marked now, so the worked solution may be shown instead. */
      canReveal?: boolean;
    };

const FINISHED = "This question is already finished. Go on to the next one.";

function refusal(e: unknown): { ok: false; message: string } {
  if (e instanceof NotFound)
    return { ok: false, message: "This question is not part of your practice." };
  if (e instanceof NotStarted) return { ok: false, message: "Press Start first." };
  if (e instanceof NotAllowed) return { ok: false, message: FINISHED };
  throw e;
}

function outcome(r: {
  result: CheckResult;
  solved: boolean;
  solution: string | null;
  setFinished: boolean;
  timing?: Timing | null;
}): PracticeOutcome {
  return {
    ok: true,
    result: r.result,
    solved: r.solved,
    solutionHtml: r.solution ? renderMarkdown(r.solution) : null,
    setFinished: r.setFinished,
    timing: r.timing ?? null,
  };
}

/**
 * Start, on a quick question: its prompt, sent only now, and how much of its
 * time is left. Pressed again, as after a reload, the clock runs on from the
 * first press.
 */
export async function startPracticeItem(
  instanceId: string,
): Promise<
  | { ok: true; item: PublicItem; seconds: number; elapsedMs: number }
  | { ok: false; message: string }
> {
  const learnerId = await requireLearnerId();
  try {
    const now = new Date();
    const s = await startItem(db(), learnerId, instanceId, now);
    return {
      ok: true,
      item: toPublicItem(instanceId, s.prompt.text, s.key.answer),
      seconds: s.seconds,
      elapsedMs: Math.max(0, now.getTime() - s.startedAt.getTime()),
    };
  } catch (e) {
    return refusal(e);
  }
}

export async function answerPracticeItem(
  instanceId: string,
  raw: unknown,
  durationMs: number | null,
): Promise<PracticeOutcome> {
  const learnerId = await requireLearnerId();
  const answer = answerSchema.parse(raw);
  const typical = learning().graph.typical;
  try {
    const peek = await peekItem(db(), learnerId, instanceId);
    if (peek.key.answer.kind !== "written") {
      return outcome(
        await submitAnswer(db(), learnerId, instanceId, answer, durationMs, {
          mark: exactMark,
          typical,
        }),
      );
    }

    // A written answer: graded against its rubric before anything is recorded.
    const spec: WrittenSpec = peek.key.answer;
    if (answer.kind !== "written") return { ok: false, message: "Write your answer in words." };
    if (answer.text.trim() === "") return { ok: false, message: "Write an answer first." };
    if (peek.attempts >= MAX_GRADINGS) {
      return {
        ok: false,
        message: `This question has had its ${MAX_GRADINGS} gradings. Show the solution to move on.`,
        canReveal: true,
      };
    }
    if (!gradingAvailable()) return gradingRefusal("unavailable");

    let grading;
    try {
      grading = await gradeWritten(
        { client: aiClient(), db: db() },
        {
          prompt: peek.prompt.text,
          spec,
          solution: peek.key.solution,
          text: answer.text,
          learnerId,
        },
      );
    } catch (e) {
      return gradingRefusal(e);
    }
    const stored = storedGrading(spec, grading);
    const r = await submitAnswer(db(), learnerId, instanceId, answer, durationMs, {
      mark: () => ({
        result: toCheckResult(grading.shown, answer.text, {
          flagged: grading.flagged,
          appeal: null,
          appealable: !peek.appealed,
        }),
        grader: "rubric",
        graderModel: grading.shown.model || null,
        feedback: stored,
        weakConcepts: stored.weakConcepts,
      }),
      typical,
    });
    return outcome(r);
  } catch (e) {
    return refusal(e);
  }
}

/**
 * "I think this is right": a fresh grading of the latest written answer, at
 * higher effort, with the learner's note. Once per question.
 */
export async function appealPracticeItem(
  instanceId: string,
  note: string,
): Promise<PracticeOutcome> {
  const learnerId = await requireLearnerId();
  const why = String(note ?? "").slice(0, 1000);
  try {
    const peek = await peekItem(db(), learnerId, instanceId);
    const last = peek.last;
    if (peek.key.answer.kind !== "written" || !last || last.grader !== "rubric")
      return { ok: false, message: "Only a graded written answer can have a fresh grading." };
    if (peek.appealed)
      return { ok: false, message: "This question has already had its fresh grading." };
    const before = last.feedback as StoredGrading;
    if (before.correct) return { ok: false, message: "This answer is already right." };
    if (!gradingAvailable()) return gradingRefusal("unavailable");

    const text = (last.answer as { text: string }).text;
    let grade;
    try {
      grade = await gradeAppeal(
        { client: aiClient(), db: db() },
        {
          prompt: peek.prompt.text,
          spec: peek.key.answer,
          solution: peek.key.solution,
          text,
          learnerId,
        },
        why,
      );
    } catch (e) {
      return gradingRefusal(e);
    }
    const r = await recordAppeal(
      db(),
      learnerId,
      instanceId,
      last.id,
      { note: why, grade },
      { typical: learning().graph.typical },
    );
    const result = toCheckResult(r.raised ? grade : before.shown, text, {
      flagged: r.raised ? false : before.flagged,
      appeal: r.raised ? "raised" : "upheld",
      appealable: false,
    });
    return outcome({
      result: { ...result, score: r.credited },
      solved: r.solved,
      solution: r.solution,
      setFinished: r.setFinished,
    });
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

export async function showPracticeSolution(instanceId: string): Promise<
  | {
      ok: true;
      solutionHtml: string;
      setFinished: boolean;
      /** A fresh question now follows in its place, to be answered right. */
      fresh: boolean;
    }
  | { ok: false; message: string }
> {
  const learnerId = await requireLearnerId();
  try {
    // A written answer that cannot be graded now may be set aside unanswered.
    const peek = await peekItem(db(), learnerId, instanceId).catch(() => null);
    const allowUnanswered =
      peek?.key.answer.kind === "written" && (peek.attempts >= MAX_GRADINGS || !gradingAvailable());
    const r = await revealSolution(db(), learnerId, instanceId, new Date(), {
      allowUnanswered,
      fresh: { itemsByConcept: practiceItems() },
    });
    return {
      ok: true,
      solutionHtml: renderMarkdown(r.solution),
      setFinished: r.setFinished,
      fresh: r.fresh !== null,
    };
  } catch (e) {
    if (e instanceof NotAllowed && !(e instanceof NotStarted))
      return { ok: false, message: "Answer once first; then the solution is yours." };
    return refusal(e);
  }
}

/** "Report a problem": the question is set aside and its answers stop counting. */
export async function reportPracticeProblem(
  instanceId: string,
  note: string,
): Promise<{ ok: true; setFinished: boolean } | { ok: false; message: string }> {
  const learnerId = await requireLearnerId();
  try {
    const r = await reportProblem(
      db(),
      learnerId,
      instanceId,
      typeof note === "string" ? note : null,
    );
    return { ok: true, setFinished: r.setFinished };
  } catch (e) {
    return refusal(e);
  }
}
