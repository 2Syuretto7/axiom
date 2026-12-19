import "server-only";
import { normalise } from "@/lib/assess/mark";
import { loadQuiz, questionId } from "@/lib/assess/load";
import type { Question } from "@/lib/assess/parse";
import { callJson, type Caller } from "@/lib/tutor/claude";
import { loadTutorLesson, type LessonQuestion, type TutorLesson } from "@/lib/tutor/lesson";
import { wrap } from "@/lib/tutor/tags";
import { solveQuestion } from "@/lib/tutor/turn";
import { findCourse } from "@/lib/curriculum";
import { units } from "@/lib/units";
import { sameFormula } from "./expr";
import { clampSeconds, disagreement, fingerprint, numeric, type FastQuestion, type FastSolve, type FastType } from "./fast";
import {
  FAST_SOLVER_INSTRUCTIONS,
  FAST_SOLVER_SCHEMA,
  FAST_WRITER_INSTRUCTIONS,
  FAST_WRITER_SCHEMA,
  SLOW_WRITER_INSTRUCTIONS,
  SLOW_WRITER_SCHEMA,
} from "./prompts";
import type { SlowBody } from "./store";

// Writing review questions. Every question is new, modelled on a real one from the unit: a
// quiz question for a fast question, a lesson exercise with its worked solution for a slow
// problem. A second, independent pass solves each one; a fast question is kept only when that
// solve and the writer's answer agree in code, and a slow problem only when the solve is
// confident (and, when it has a short answer, agrees too). This file decides; the caller saves.

export type Written<T> = { body: T; fingerprint: string; rejected: string | null };

const pick = <T>(xs: T[], random = Math.random): T => xs[Math.floor(random() * xs.length)];

const unitOf = (course: string, unit: string) => units[course]?.find((u) => u.id === unit) ?? null;

function topicLine(course: string, unit: string) {
  const c = findCourse(course);
  const u = unitOf(course, unit);
  const lessons = u?.lessons.map((l) => l.title).join("; ") ?? "";
  return `Course ${course}${c ? ` (${c.title})` : ""}, unit "${u?.title ?? unit}". Its lessons: ${lessons}.`;
}

/** Fast seeds: the unit quiz's questions with one exact answer. */
export function fastSeeds(course: string, unit: string): { id: string; q: Question }[] {
  const quiz = loadQuiz(course, unit);
  return (quiz?.questions ?? []).filter((q) => q.type !== "written").map((q) => ({ id: questionId(course, unit, q.n), q }));
}

/** Slow seeds: the unit's lesson exercises that have worked solutions. */
export function slowSeeds(course: string, unit: string): { id: string; lesson: TutorLesson; q: LessonQuestion }[] {
  const u = unitOf(course, unit);
  return (u?.lessons ?? []).flatMap((l) => {
    const lesson = loadTutorLesson(`${course}/${l.id}`);
    if (!lesson) return [];
    return lesson.questions.filter((q) => q.solution).map((q) => ({ id: `${lesson.lessonId}/ex-${q.number}`, lesson, q }));
  });
}

function seedText(q: Question): string {
  const lines = [`Type: ${q.type}`, q.prompt];
  if (q.options.length) lines.push(q.options.map((o, i) => `- [${q.right.includes(i) ? "x" : " "}] ${o}`).join("\n"));
  if (q.answers.length) lines.push(`Answer: ${q.answers.join(" | ")}`);
  lines.push(`Worked answer:\n${q.why}`);
  return lines.join("\n\n");
}

type RawFast = {
  type: FastType;
  prompt: string;
  options: string[];
  right: number;
  answer: string;
  also_accepted: string[];
  check: string;
  why: string;
  seconds: number;
};

function toFast(r: RawFast): FastQuestion {
  const type: FastType = (["choice", "number", "expression", "text"] as const).includes(r.type) ? r.type : "text";
  return {
    type,
    prompt: String(r.prompt ?? "").trim(),
    options: type === "choice" && Array.isArray(r.options) ? r.options.map(String) : [],
    right: type === "choice" && Number.isInteger(r.right) ? r.right : -1,
    answer: type === "choice" ? "" : String(r.answer ?? "").trim(),
    alsoAccepted: type === "choice" || !Array.isArray(r.also_accepted) ? [] : r.also_accepted.map(String).filter((a) => a.trim()),
    check: type === "number" ? String(r.check ?? "") : "",
    why: String(r.why ?? "").trim(),
    seconds: clampSeconds(Number(r.seconds)),
  };
}

function solverText(q: FastQuestion): string {
  const lines = [wrap("question", q.prompt)];
  if (q.type === "choice") lines.push(`Options, numbered from 0:\n${q.options.map((o, i) => `${i}. ${o}`).join("\n")}`);
  const form = {
    choice: "Choose one option.",
    number: "The answer is a single number.",
    expression: "The answer is a formula.",
    text: "The answer is one word or a very short phrase.",
  }[q.type];
  lines.push(form);
  return lines.join("\n\n");
}

/** Writes up to three fast questions for a topic, each checked. */
export async function writeFast(
  call: Caller,
  topic: { course: string; unit: string },
  used: string[],
  random = Math.random,
): Promise<{ seed: string; items: Written<FastQuestion>[] } | null> {
  const seeds = fastSeeds(topic.course, topic.unit);
  if (!seeds.length) return null;
  const seed = pick(seeds, random);
  const context = [
    topicLine(topic.course, topic.unit),
    wrap("real_question", seedText(seed.q)),
    wrap("already_written", used.length ? used.map((p, i) => `${i + 1}. ${p}`).join("\n\n") : "(none yet)"),
  ].join("\n\n");
  const written = await callJson<{ questions: RawFast[] }>(call, {
    job: "review_write_fast",
    system: [FAST_WRITER_INSTRUCTIONS],
    messages: [{ role: "user", content: `${context}\n\nWrite three new fast questions modelled on the real question, each different from the others.` }],
    schema: FAST_WRITER_SCHEMA as unknown as Record<string, unknown>,
  });
  const questions = (Array.isArray(written?.questions) ? written.questions : []).slice(0, 3).map(toFast);
  const seen = new Set([...used, seed.q.prompt].map(fingerprint));
  const items = await Promise.all(
    questions.map(async (q): Promise<Written<FastQuestion>> => {
      const fp = fingerprint(q.prompt);
      if (seen.has(fp)) return { body: q, fingerprint: fp, rejected: "repeats a question already written" };
      seen.add(fp);
      let solve: FastSolve;
      try {
        solve = await callJson<FastSolve>(call, {
          job: "review_solve_fast",
          system: [FAST_SOLVER_INSTRUCTIONS],
          messages: [{ role: "user", content: solverText(q) }],
          schema: FAST_SOLVER_SCHEMA as unknown as Record<string, unknown>,
        });
      } catch {
        return { body: q, fingerprint: fp, rejected: "the solver could not be reached" };
      }
      const reason = disagreement(q, {
        answer: String(solve?.answer ?? ""),
        choice: Number.isInteger(solve?.choice) ? solve.choice : -1,
        confident: Boolean(solve?.confident),
      });
      return { body: q, fingerprint: fp, rejected: reason };
    }),
  );
  return { seed: seed.id, items };
}

/** Whether a slow problem's two answers agree: in value, as formulas, or word for word. */
export function slowAnswersAgree(a: string, others: string[]): boolean {
  for (const b of others) {
    if (!b.trim()) continue;
    const x = numeric(a);
    const y = numeric(b);
    if (x !== null && y !== null) {
      if (Math.abs(x - y) <= 1e-9 * Math.max(1, Math.abs(x))) return true;
      continue;
    }
    if (sameFormula(a, b) === true) return true;
    if (normalise(a) === normalise(b)) return true;
  }
  return false;
}

type RawSlow = { prompt: string; kind: SlowBody["kind"]; answer: string; solution: string };

/** Writes one slow problem for a topic, checked by an independent full solve. */
export async function writeSlow(
  call: Caller,
  topic: { course: string; unit: string },
  used: string[],
  random = Math.random,
): Promise<{ seed: string; lessonId: string; item: Written<SlowBody> } | null> {
  const seeds = slowSeeds(topic.course, topic.unit);
  if (!seeds.length) return null;
  const seed = pick(seeds, random);
  const context = [
    topicLine(topic.course, topic.unit),
    wrap("real_exercise", `${seed.q.prompt}\n\nWorked solution:\n${seed.q.solution}`),
    wrap("already_written", used.length ? used.map((p, i) => `${i + 1}. ${p}`).join("\n\n") : "(none yet)"),
  ].join("\n\n");
  const raw = await callJson<RawSlow>(call, {
    job: "review_write_slow",
    system: [SLOW_WRITER_INSTRUCTIONS, wrap("lesson", `# ${seed.lesson.title}\n\n${seed.lesson.markdown}`)],
    messages: [{ role: "user", content: `${context}\n\nWrite one new slow problem modelled on the real exercise.` }],
    schema: SLOW_WRITER_SCHEMA as unknown as Record<string, unknown>,
  });
  const kind = (["number", "expression", "word", "proof", "other"] as const).includes(raw?.kind) ? raw.kind : "other";
  const body: SlowBody = {
    prompt: String(raw?.prompt ?? "").trim(),
    kind,
    answer: kind === "proof" ? "" : String(raw?.answer ?? "").trim(),
    alsoAccepted: [],
    solution: String(raw?.solution ?? "").trim(),
  };
  const fp = fingerprint(body.prompt);
  const done = (rejected: string | null) => ({ seed: seed.id, lessonId: seed.lesson.lessonId, item: { body, fingerprint: fp, rejected } });
  if (!body.prompt || !body.solution) return done("the problem or its solution is missing");
  if (new Set([...used, seed.q.prompt].map(fingerprint)).has(fp)) return done("repeats a problem already written");
  if (kind !== "proof" && !body.answer) return done("no final answer");

  let solved;
  try {
    solved = await solveQuestion(call, seed.lesson, body.prompt, null);
  } catch {
    return done("the solver could not be reached");
  }
  if (!solved.confident) return done("the solver was not confident");
  if (kind !== "proof") {
    if (solved.kind === "proof") return done("the solver read it as a proof");
    if (!slowAnswersAgree(body.answer, [solved.answer, ...solved.alsoAccepted])) {
      return done(`the solver's answer "${solved.answer}" differs from "${body.answer}"`);
    }
    body.alsoAccepted = [solved.answer, ...solved.alsoAccepted].filter((a) => a && normalise(a) !== normalise(body.answer));
  }
  return done(null);
}
