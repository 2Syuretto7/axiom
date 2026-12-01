/**
 * Capstone grading. Each part is a written answer, graded against its own
 * rubric by the rubric grader (lib/assess/grade.ts), with the same honesty
 * rules: the grader sees the reference solution and other known routes,
 * never the anchors, and a borderline grade gets a second opinion. Capstones
 * go on their own route, the strongest model at the highest effort.
 *
 * The verdict is for the capstone as a whole, worked out here in code:
 * every criterion of every part at least 1 of 2, no part with a failing
 * line, and the total at least the pass mark.
 *
 * Free of Next.js, like the grader, so tests replay recorded responses.
 */
import type Anthropic from "@anthropic-ai/sdk";
import type { WrittenSpec } from "@/lib/assess/answers";
import { gradeWritten, toFeedback, type Grade, type GradeRequest } from "@/lib/assess/grade";
import {
  CRITERIA,
  numberLines,
  PASS_MARK,
  rubricScore,
  type RubricFeedback,
} from "@/lib/assess/rubric";
import type { CapstoneInfo } from "@/lib/content/load";
import type { CapstonePart } from "@/lib/content/schema";
import type { AppDb } from "@/lib/db/types";

type Deps = { client: Anthropic; db: AppDb; now?: () => Date };

/** Submissions a round allows: the first and two revisions. */
export const MAX_SUBMISSIONS = 3;

/** After a round's last submission falls short, the capstone rests this long before a fresh round. */
export const REST_DAYS = 3;

/** The longest answer a part takes, in characters: room for a long proof, a stop for a runaway paste. */
export const PART_LIMIT = 20_000;

/** A part's grade as kept with the submission. */
export type PartGrade = {
  shown: Grade;
  /** Every grading made for this part, first first. */
  gradings: Grade[];
  flagged: boolean;
};

/** What a graded submission keeps, in capstone_submission.feedback. */
export type CapstoneGrading = {
  graderVersion: string;
  parts: Record<string, PartGrade>;
};

export type CapstoneVerdict = {
  passed: boolean;
  /** Over every criterion of every part, 0 to 1. */
  score: number;
};

/** The request for one part: the part's question, set in its capstone, on the capstone route. */
export function partRequest(
  capstone: Pick<CapstoneInfo, "title" | "parts">,
  part: CapstonePart,
  text: string,
  learnerId?: string | null,
): GradeRequest {
  const n = capstone.parts.findIndex((p) => p.id === part.id) + 1;
  return {
    prompt: `Part ${n} of ${capstone.parts.length} of the capstone "${capstone.title}": ${part.title}.\n\n${part.prompt.trim()}`,
    spec: part.answer,
    solution: part.solution,
    text,
    learnerId,
    purpose: "capstone_grading",
  };
}

/** An empty part is not sent to the grader: it scores nothing. */
export function blankGrade(spec: WrittenSpec): Grade {
  return {
    criteria: spec.rubric.map((r) => ({
      id: r.criterion,
      label: CRITERIA[spec.genre][r.criterion]?.label ?? r.criterion,
      score: 0,
      reason: "Nothing was written for this part.",
    })),
    failure: null,
    confidence: "high",
    summary: "Nothing was written for this part.",
    score: 0,
    correct: false,
    model: "",
    costUsd: 0,
  };
}

/** Grades one part. Throws as gradeWritten does when the grader cannot be reached. */
export async function gradePart(
  deps: Deps,
  capstone: Pick<CapstoneInfo, "title" | "parts">,
  part: CapstonePart,
  text: string,
  learnerId?: string | null,
): Promise<PartGrade> {
  if (numberLines(text).length === 0) {
    return { shown: blankGrade(part.answer), gradings: [], flagged: false };
  }
  const g = await gradeWritten(deps, partRequest(capstone, part, text, learnerId));
  return { shown: g.shown, gradings: g.gradings, flagged: g.flagged };
}

/**
 * The verdict on a whole capstone from its parts' grades. A part with no
 * grade yet counts as unmet.
 */
export function capstoneVerdict(
  capstone: Pick<CapstoneInfo, "parts">,
  parts: Record<string, Pick<PartGrade, "shown">>,
): CapstoneVerdict {
  const scores: number[] = [];
  let failing = false;
  for (const part of capstone.parts) {
    const g = parts[part.id]?.shown;
    if (!g) {
      scores.push(...part.answer.rubric.map(() => 0));
      continue;
    }
    if (g.failure) failing = true;
    scores.push(...g.criteria.map((c) => c.score));
  }
  const score = rubricScore(scores);
  const passed = !failing && scores.length > 0 && scores.every((s) => s >= 1) && score >= PASS_MARK;
  return { passed, score };
}

/**
 * The concepts a weak criterion exercises, each with the mean of its
 * criteria's marks (0 to 1). Weak means short of full marks; these go back
 * into review, the weaker the sooner.
 */
export function weakConcepts(
  capstone: Pick<CapstoneInfo, "parts">,
  parts: Record<string, Pick<PartGrade, "shown">>,
): Array<{ conceptId: string; mean: number }> {
  const marks = new Map<string, number[]>();
  const weak = new Set<string>();
  for (const part of capstone.parts) {
    const g = parts[part.id]?.shown;
    if (!g) continue;
    for (const r of part.answer.rubric) {
      const score = g.criteria.find((c) => c.id === r.criterion)?.score ?? 0;
      for (const c of r.concepts) {
        marks.set(c, [...(marks.get(c) ?? []), score / 2]);
        if (score < 2) weak.add(c);
      }
    }
  }
  return [...weak].map((conceptId) => {
    const m = marks.get(conceptId)!;
    return { conceptId, mean: m.reduce((a, b) => a + b, 0) / m.length };
  });
}

/** What the learner is shown about one graded part: the practice feedback, without appeals. */
export function partFeedback(grade: PartGrade, text: string): RubricFeedback & { summary: string } {
  return {
    ...toFeedback(grade.shown, text, { flagged: grade.flagged, appeal: null, appealable: false }),
    summary: grade.shown.summary,
  };
}
