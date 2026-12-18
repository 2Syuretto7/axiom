import { body, guard, json, refuse } from "@/lib/assess/http";
import { loadQuiz, questionId, questionKey } from "@/lib/assess/load";
import { isRight, nextReview, readResponse } from "@/lib/assess/mark";
import { reviewBoxes, saveMarkedAttempt, scheduleReviews } from "@/lib/assess/store";

/** Marks a unit quiz at once, saves the attempt, and puts its questions into review. */
export async function POST(request: Request) {
  const refused = await guard(request);
  if (refused) return refused;
  const b = await body(request);
  const course = typeof b?.course === "string" ? b.course : "";
  const unit = typeof b?.unit === "string" ? b.unit : "";
  const quiz = loadQuiz(course, unit);
  if (!quiz) return refuse(404, "No such quiz.");
  const raw = (b?.responses ?? {}) as Record<string, unknown>;

  const results = quiz.questions.map((q) => {
    const id = questionId(course, unit, q.n);
    const response = readResponse(q, raw[q.n]);
    return { q, id, response, right: isRight(q, response ?? undefined) };
  });
  const score = results.filter((r) => r.right).length;
  const passed = score >= quiz.pass;

  await saveMarkedAttempt({
    kind: "quiz",
    course,
    assessment: unit,
    answers: results.map((r) => ({
      questionId: r.id,
      response: r.response,
      marks: r.right ? 1 : 0,
      maxMarks: 1,
      status: "marked",
    })),
    score,
    maxScore: results.length,
    passed,
  });
  const boxes = await reviewBoxes(results.map((r) => r.id));
  await scheduleReviews(results.map((r) => ({ questionId: r.id, ...nextReview(boxes.get(r.id) ?? 0, r.right) })));

  return json(200, {
    ok: true,
    score,
    outOf: results.length,
    pass: quiz.pass,
    passed,
    results: results.map((r) => ({ id: r.id, n: r.q.n, right: r.right, key: questionKey(r.q) })),
  });
}
