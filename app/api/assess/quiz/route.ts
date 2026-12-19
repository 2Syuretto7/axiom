import { body, guard, json, refuse } from "@/lib/assess/http";
import { loadQuiz, questionId, questionKey } from "@/lib/assess/load";
import { isRight, readResponse } from "@/lib/assess/mark";
import { saveMarkedAttempt } from "@/lib/assess/store";
import { addTopics, quizMissed } from "@/lib/review/store";

/** Marks a unit quiz at once, saves the attempt, and puts its unit into review. */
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
  // The unit joins review; any miss brings its fast round back tomorrow, ahead of a retake.
  await addTopics([{ course, unit }]);
  if (score < results.length) await quizMissed(course, unit);

  return json(200, {
    ok: true,
    score,
    outOf: results.length,
    pass: quiz.pass,
    passed,
    results: results.map((r) => ({ id: r.id, n: r.q.n, right: r.right, key: questionKey(r.q) })),
  });
}
