import { examView, freshAttempt } from "@/lib/assess/exam";
import { body, guard, json, refuse } from "@/lib/assess/http";
import { findQuestion, loadExam } from "@/lib/assess/load";
import { claimForMarking, loadAnswers, loadPhotos, saveWrittenMark } from "@/lib/assess/store";
import { markWritten } from "@/lib/assess/written";
import { callClaude, hasApiKey } from "@/lib/tutor/claude";

export const maxDuration = 300;

/** The examiner marks one written answer of a closed exam. */
export async function POST(request: Request, ctx: RouteContext<"/api/assess/exam/[id]/mark">) {
  const refused = await guard(request);
  if (refused) return refused;
  const attempt = await freshAttempt((await ctx.params).id);
  if (!attempt || attempt.kind !== "exam" || attempt.submittedAt === null) return refuse(404, "No closed exam attempt here.");
  const b = await body(request);
  const id = typeof b?.questionId === "string" ? b.questionId : "";
  const found = attempt.questionIds.includes(id) ? findQuestion(id) : null;
  if (!found || found.question.type !== "written") return refuse(404, "No such written question in this exam.");
  if (!hasApiKey()) return refuse(503, "The examiner is not set up on this deployment: its Anthropic API key is missing.");

  const pass = loadExam(attempt.course ?? "")?.pass ?? Infinity;
  if (await claimForMarking(attempt.id, id)) {
    const answer = (await loadAnswers(attempt.id)).find((a) => a.questionId === id);
    const response = answer?.response;
    const text = response?.kind === "written" ? response.text : "";
    const photoIds = response?.kind === "written" ? response.photoIds : [];
    try {
      const photos = await loadPhotos(attempt.id, id, photoIds);
      const verdict = await markWritten(callClaude, found.question, { text, photos: photos.map((p) => p.data) });
      await saveWrittenMark(attempt.id, id, verdict, pass);
    } catch {
      await saveWrittenMark(attempt.id, id, { failed: true }, pass);
    }
  }
  const view = await examView((await freshAttempt(attempt.id))!);
  return json(200, { ok: true, attempt: view, now: new Date().toISOString() });
}
