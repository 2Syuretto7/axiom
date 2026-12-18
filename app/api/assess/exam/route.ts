import { body, guard, json, refuse } from "@/lib/assess/http";
import { examSummary, isOverdue, close } from "@/lib/assess/exam";
import { EXAM, loadExam, questionId } from "@/lib/assess/load";
import { examAttempts, startExam } from "@/lib/assess/store";

async function attemptsOf(course: string) {
  let attempts = await examAttempts(course);
  const overdue = attempts.filter((a) => isOverdue(a));
  if (overdue.length) {
    for (const a of overdue) await close(a);
    attempts = await examAttempts(course);
  }
  return attempts;
}

/** A course's exam: what it is, past attempts, and the attempt in progress if there is one. */
export async function GET(request: Request) {
  const refused = await guard(request);
  if (refused) return refused;
  const course = new URL(request.url).searchParams.get("course") ?? "";
  const summary = examSummary(course);
  if (!summary) return refuse(404, "This course has no exam yet.");
  const attempts = await attemptsOf(course);
  return json(200, {
    ok: true,
    exam: summary,
    open: attempts.find((a) => a.submittedAt === null)?.id ?? null,
    attempts: attempts
      .filter((a) => a.submittedAt !== null)
      .map((a) => ({ id: a.id, startedAt: a.startedAt, submittedAt: a.submittedAt, score: a.score, maxScore: a.maxScore, passed: a.passed })),
  });
}

/** Starts the clock. An attempt already in progress is returned instead of a second one. */
export async function POST(request: Request) {
  const refused = await guard(request);
  if (refused) return refused;
  const b = await body(request);
  const course = typeof b?.course === "string" ? b.course : "";
  const exam = loadExam(course);
  if (!exam) return refuse(404, "This course has no exam yet.");
  const open = (await attemptsOf(course)).find((a) => a.submittedAt === null);
  if (open) return json(200, { ok: true, id: open.id });
  const attempt = await startExam(
    course,
    exam.questions.map((q) => ({ id: questionId(course, EXAM, q.n), marks: q.marks })),
    exam.minutes ?? 180,
  );
  return json(200, { ok: true, id: attempt.id });
}
