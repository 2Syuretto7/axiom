/**
 * A stand-in grader for tests: it marks a written answer exactly as the
 * item's anchor with the same text is marked, and gives anything else zero.
 * The real grader is held to the same anchors by `npm run eval:grader`.
 */
import type { Answer, WrittenSpec } from "@/lib/assess/answers";
import { exactMark } from "@/lib/assess/check";
import { storedGrading, toCheckResult, type Grade } from "@/lib/assess/grade";
import {
  CRITERIA,
  numberLines,
  rubricScore,
  rubricVerdict,
  type CriterionScore,
} from "@/lib/assess/rubric";
import type { ItemKey, Marked } from "@/lib/learn/store";

const same = (a: string, b: string) => numberLines(a).join("\n") === numberLines(b).join("\n");

export function anchorGrade(spec: WrittenSpec, text: string): Grade {
  const anchor = spec.anchors.find((a) => same(a.answer, text));
  const criteria = spec.rubric.map((r) => ({
    id: r.criterion,
    label: CRITERIA[spec.genre][r.criterion].label,
    score: (anchor?.scores[r.criterion] ?? 0) as CriterionScore,
    reason: anchor ? `As the "${anchor.label}" anchor.` : "Not one of the anchors.",
  }));
  const failure = anchor
    ? anchor.failsAt === null
      ? null
      : { line: anchor.failsAt, kind: anchor.failure ?? "unjustified-step", why: "Fails here." }
    : { line: 1, kind: "non-sequitur" as const, why: "Fails here." };
  const scores = criteria.map((c) => c.score);
  return {
    criteria,
    failure,
    confidence: "high",
    summary: anchor ? `Graded as the "${anchor.label}" anchor.` : "Not one of the anchors.",
    score: rubricScore(scores),
    correct: rubricVerdict(scores, failure?.line ?? null),
    model: "anchor-grader",
    costUsd: 0,
  };
}

/** Marks any item: exact kinds by code, written ones by their anchors. */
export function markByAnchors(key: ItemKey, answer: Answer): Marked {
  if (key.answer.kind !== "written") return exactMark(key, answer);
  const text = answer.kind === "written" ? answer.text : "";
  const shown = anchorGrade(key.answer, text);
  const grading = { shown, gradings: [shown], flagged: false };
  const stored = storedGrading(key.answer, grading);
  return {
    result: toCheckResult(shown, text, { flagged: false, appeal: null, appealable: true }),
    grader: "rubric",
    graderModel: shown.model,
    feedback: stored,
    weakConcepts: stored.weakConcepts,
  };
}

/** The anchor that is right, and one that is not: what a learner might write. */
export function anchorAnswers(spec: WrittenSpec) {
  const right = spec.anchors.find((a) =>
    rubricVerdict(
      spec.rubric.map((r) => a.scores[r.criterion] ?? 0),
      a.failsAt,
    ),
  )!;
  const wrong = spec.anchors.find((a) => a !== right && a.failsAt !== null)!;
  return { right: right.answer, wrong: wrong.answer, wrongLine: wrong.failsAt! };
}
