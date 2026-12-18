import { close, examView, freshAttempt } from "@/lib/assess/exam";
import { body, guard, json, refuse } from "@/lib/assess/http";
import { findQuestion } from "@/lib/assess/load";
import { readResponse } from "@/lib/assess/mark";
import { saveExamAnswer } from "@/lib/assess/store";

/** The attempt: its questions while open; its marks, feedback and solutions once closed. */
export async function GET(request: Request, ctx: RouteContext<"/api/assess/exam/[id]">) {
  const refused = await guard(request);
  if (refused) return refused;
  const attempt = await freshAttempt((await ctx.params).id);
  const view = attempt ? await examView(attempt) : null;
  if (!view) return refuse(404, "No such exam attempt.");
  return json(200, { ok: true, attempt: view, now: new Date().toISOString() });
}

/** Saves one answer while the exam is open. */
export async function PUT(request: Request, ctx: RouteContext<"/api/assess/exam/[id]">) {
  const refused = await guard(request);
  if (refused) return refused;
  const attempt = await freshAttempt((await ctx.params).id);
  if (!attempt || attempt.kind !== "exam") return refuse(404, "No such exam attempt.");
  const b = await body(request);
  const id = typeof b?.questionId === "string" ? b.questionId : "";
  const found = attempt.questionIds.includes(id) ? findQuestion(id) : null;
  if (!found) return refuse(404, "No such question in this exam.");
  const response = b?.response === null ? null : readResponse(found.question, b?.response);
  if (b?.response !== null && !response) return refuse(400, "This answer can’t be saved.");
  if (!(await saveExamAnswer(attempt.id, id, response))) return refuse(409, "Time is up: this exam is closed.");
  return json(200, { ok: true });
}

/** Hands the exam in: answers are saved one last time, the exam closes, and instant marks are given. */
export async function POST(request: Request, ctx: RouteContext<"/api/assess/exam/[id]">) {
  const refused = await guard(request);
  if (refused) return refused;
  const attempt = await freshAttempt((await ctx.params).id);
  if (!attempt || attempt.kind !== "exam") return refuse(404, "No such exam attempt.");
  if (attempt.submittedAt === null) {
    const b = await body(request);
    const raw = (b?.responses ?? {}) as Record<string, unknown>;
    for (const id of attempt.questionIds) {
      const found = findQuestion(id);
      if (!found || !(id in raw)) continue;
      const response = readResponse(found.question, raw[id]);
      if (response) await saveExamAnswer(attempt.id, id, response);
    }
    await close(attempt);
  }
  const view = await examView((await freshAttempt(attempt.id))!);
  return json(200, { ok: true, attempt: view, now: new Date().toISOString() });
}
