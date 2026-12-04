/**
 * The grader must agree with every anchored example answer before a change
 * to it merges. For each anchor, the real grader (with its second opinion,
 * exactly as learners meet it) must:
 *
 * - give the same verdict, right or not yet;
 * - point at the anchor's failing line, when the anchor names one, and at
 *   no line when the anchor is right;
 * - score every criterion within one point of the anchor.
 *
 *   ANTHROPIC_API_KEY=... npm run eval:grader
 *   EVAL_ITEM_FILES=content/items/foundations-1/counting.yaml npm run eval:grader
 *   EVAL_ITEM_FILES=content/capstones/foundations-1/mini-1.yaml npm run eval:grader
 *   EVAL_ITEMS=f1.counting.prove-not-seven-and-eight,capstone:f1.mini-1 npm run eval:grader
 *
 * Every anchor is graded, as in Bedrock: nothing is sampled. EVAL_ITEM_FILES
 * (which CI sets from scripts/eval-scope.mjs) or EVAL_ITEMS (item ids, or
 * capstone:<id>) narrow it; EVAL_MAX_ANCHORS caps a quick run by hand, with
 * an even spread, and CI never sets it.
 *
 * Capstone parts are graded on the capstone route, as learners meet them.
 * Each anchor costs roughly USD 0.05 to 0.20 to grade, a capstone part more:
 * every anchor (about 180) comes to roughly USD 15 to 30. Spending is
 * recorded in a throwaway database, never in Axiom's.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import Anthropic from "@anthropic-ai/sdk";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { WrittenSpec } from "@/lib/assess/answers";

type Anchor = WrittenSpec["anchors"][number];
import { gradeWritten, type Grade, type GradeRequest } from "@/lib/assess/grade";
import { partRequest } from "@/lib/capstone/grade";
import { rubricVerdict } from "@/lib/assess/rubric";
import { loadContent } from "@/lib/content/load";
import type { AppDb } from "@/lib/db/types";
import { freshDatabase } from "../support/pglite";

const key = process.env.ANTHROPIC_API_KEY;
if (!key) {
  throw new Error("eval:grader grades every anchor with the real grader: set ANTHROPIC_API_KEY.");
}

const list = (v: string | undefined) =>
  (v ?? "")
    .split(",")
    .map((f) => f.trim())
    .filter(Boolean);
const files = list(process.env.EVAL_ITEM_FILES);
const ids = list(process.env.EVAL_ITEMS);
/** In scope: everything when nothing is named, otherwise what a file or an id names. */
const wanted = (file: string, id: string) =>
  (files.length === 0 && ids.length === 0) || files.includes(file) || ids.includes(id);
/** Every anchor, unless EVAL_MAX_ANCHORS caps a quick run by hand. */
const limit = Number(process.env.EVAL_MAX_ANCHORS ?? Infinity);

const content = loadContent();
type Case = { id: string; request: GradeRequest; spec: WrittenSpec; anchor: Anchor };
const cases: Case[] = [
  ...content.items
    .filter((i) => i.answer.kind === "written")
    .filter((i) => wanted(i.file, i.id))
    .flatMap((item) =>
      (item.answer as WrittenSpec).anchors.map((anchor) => ({
        id: item.id,
        spec: item.answer as WrittenSpec,
        request: {
          prompt: item.prompt,
          spec: item.answer as WrittenSpec,
          solution: item.solution,
          text: anchor.answer,
        },
        anchor,
      })),
    ),
  // Capstone parts, graded exactly as learners meet them: on the capstone route.
  ...content.capstones
    .filter((c) => wanted(c.file, `capstone:${c.id}`))
    .flatMap((capstone) =>
      capstone.parts.flatMap((part) =>
        part.answer.anchors.map((anchor) => ({
          id: `${capstone.id}/${part.id}`,
          spec: part.answer,
          request: partRequest(capstone, part, anchor.answer),
          anchor,
        })),
      ),
    ),
];
// Past a cap, an even spread across items and anchors.
const step = Number.isFinite(limit) ? Math.max(1, Math.ceil(cases.length / limit)) : 1;
const chosen = cases.filter((_, i) => i % step === 0);

const client = new Anthropic({ apiKey: key, maxRetries: 3 });
let db: AppDb;
let close: () => Promise<void>;
const rows: string[] = [];
let cost = 0;

beforeAll(async () => {
  ({ db, close } = await freshDatabase());
});

afterAll(async () => {
  await close?.();
  const report = [
    `# Grader eval`,
    ``,
    `${chosen.length} of ${cases.length} anchors graded, USD ${cost.toFixed(2)} in all.`,
    ``,
    `| Item | Anchor | Expected | Got | Line expected | Line got | Criteria (anchor → grader) |`,
    `| --- | --- | --- | --- | --- | --- | --- |`,
    ...rows,
    ``,
  ].join("\n");
  mkdirSync("eval-results", { recursive: true });
  writeFileSync("eval-results/grader.md", report);
  process.stdout.write(`\n${report}\n`);
});

describe.concurrent("the grader agrees with the anchored answers", () => {
  it.skipIf(chosen.length > 0)("has anchors to grade", () => {
    throw new Error("No written items in scope.");
  });

  for (const { id, spec, request, anchor } of chosen) {
    it(`${id}: ${anchor.label}`, async () => {
      const ids = spec.rubric.map((r) => r.criterion);
      const expected = rubricVerdict(
        ids.map((id) => anchor.scores[id]),
        anchor.failsAt,
      );
      const grading = await gradeWritten({ client, db }, request);
      const g: Grade = grading.shown;
      cost += grading.gradings.reduce((a, x) => a + x.costUsd, 0);
      const criteria = g.criteria
        .map((c) => `${c.id} ${anchor.scores[c.id]}→${c.score}`)
        .join(", ");
      rows.push(
        `| ${id} | ${anchor.label} | ${expected ? "right" : "not yet"} | ${g.correct ? "right" : "not yet"}${grading.flagged ? " (flagged)" : ""} | ${anchor.failsAt ?? "none"} | ${g.failure?.line ?? "none"} | ${criteria} |`,
      );

      expect(g.correct, `verdict on "${anchor.label}": ${g.summary}`).toBe(expected);
      if (anchor.failsAt !== null)
        expect(g.failure?.line, `failing line: ${g.failure?.why ?? "none given"}`).toBe(
          anchor.failsAt,
        );
      else if (expected) expect(g.failure, "a right answer has no failing line").toBeNull();
      for (const c of g.criteria) {
        expect(
          Math.abs(c.score - anchor.scores[c.id]),
          `${c.id}: anchor ${anchor.scores[c.id]}, grader ${c.score} (${c.reason})`,
        ).toBeLessThanOrEqual(1);
      }
    });
  }
});
