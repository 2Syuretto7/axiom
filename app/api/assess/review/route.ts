import { body, guard, json, refuse } from "@/lib/assess/http";
import { findQuestion, publicQuestion, questionKey } from "@/lib/assess/load";
import { isRight, nextReview, readResponse } from "@/lib/assess/mark";
import { passedUnits, reviewBoxes, reviewQueue, saveMarkedAttempt, scheduleReviews } from "@/lib/assess/store";
import { findCourse } from "@/lib/curriculum";
import { units } from "@/lib/units";

const SIZE = 10;

/** Questions in review whose unit is complete (a unit's quiz is passed), with when each is due. */
async function eligible() {
  const [queue, passed] = await Promise.all([reviewQueue(), passedUnits()]);
  return queue.flatMap((item) => {
    const found = findQuestion(item.questionId);
    if (!found || found.question.type === "written") return [];
    if (!passed.has(`${found.course}/${found.assessment}`)) return [];
    return [{ ...item, ...found }];
  });
}

const unitTitle = (course: string, unit: string) => units[course]?.find((u) => u.id === unit)?.title ?? unit;

/** Today's review: up to ten due questions from units already complete, oldest first, shuffled. */
export async function GET(request: Request) {
  const refused = await guard(request);
  if (refused) return refused;
  const items = await eligible();
  const now = Date.now();
  const due = items.filter((i) => new Date(i.dueAt).getTime() <= now);
  const set = due.slice(0, SIZE);
  for (let i = set.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [set[i], set[j]] = [set[j], set[i]];
  }
  const later = items.filter((i) => new Date(i.dueAt).getTime() > now);
  return json(200, {
    ok: true,
    dueCount: due.length,
    inReview: items.length,
    nextDue: later[0]?.dueAt ?? null,
    questions: set.map((i) => ({
      ...publicQuestion(i.course, i.assessment, i.question),
      from: `${findCourse(i.course)?.code ?? i.course} · ${unitTitle(i.course, i.assessment)}`,
      box: i.box,
    })),
  });
}

/** Marks a review at once and moves each question to its next box. */
export async function POST(request: Request) {
  const refused = await guard(request);
  if (refused) return refused;
  const b = await body(request);
  const raw = b?.responses;
  if (!raw || typeof raw !== "object") return refuse(400, "Send your answers.");
  const allowed = new Set((await eligible()).map((i) => i.questionId));
  const entries = Object.entries(raw as Record<string, unknown>).slice(0, SIZE);
  const results = entries.flatMap(([id, value]) => {
    const found = allowed.has(id) ? findQuestion(id) : null;
    if (!found) return [];
    const response = readResponse(found.question, value);
    return [{ id, q: found.question, response, right: isRight(found.question, response ?? undefined) }];
  });
  if (!results.length) return refuse(400, "None of these questions is in review.");
  const score = results.filter((r) => r.right).length;
  await saveMarkedAttempt({
    kind: "review",
    course: null,
    assessment: null,
    answers: results.map((r) => ({ questionId: r.id, response: r.response, marks: r.right ? 1 : 0, maxMarks: 1, status: "marked" })),
    score,
    maxScore: results.length,
    passed: null,
  });
  const boxes = await reviewBoxes(results.map((r) => r.id));
  const next = results.map((r) => ({ questionId: r.id, ...nextReview(boxes.get(r.id) ?? 0, r.right) }));
  await scheduleReviews(next);
  return json(200, {
    ok: true,
    score,
    outOf: results.length,
    results: results.map((r, i) => ({ id: r.id, right: r.right, key: questionKey(r.q), dueAt: next[i].due.toISOString() })),
  });
}
