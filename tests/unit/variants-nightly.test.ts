/**
 * The nightly variant job, against a real (in-memory) Postgres and a stand-in
 * Message Batches API behind the real SDK: what it asks for, the dry run that
 * sends and writes nothing, collecting written variants (turning away near
 * copies and failures), the independent check that discards mismatches, and
 * that nothing pauses it, however much the month has cost: there is no cap.
 */
import { and, eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { AnswerSpec } from "@/lib/assess/answers";
import { MODELS, ROUTES } from "@/lib/ai/models";
import { loadContent, type ItemInfo } from "@/lib/content/load";
import { aiUsage, conceptState, learner, variant, variantBatch } from "@/lib/db/schema";
import type { AppDb } from "@/lib/db/types";
import {
  PROOF_CHECK_INSTRUCTIONS,
  SOLVER_INSTRUCTIONS,
  WRITER_INSTRUCTIONS,
} from "@/lib/variants/prompts";
import {
  agrees,
  demand,
  PER_TEMPLATE,
  retireStale,
  runNightly,
  toVariant,
} from "@/lib/variants/nightly";
import { FakeBatches, type Outcome, type SentRequest } from "../support/fake-batches";
import { freshDatabase } from "../support/pglite";

const items = loadContent().items;
const counting = items.filter((i) => i.concept === "f1.counting");
const byId = new Map(items.map((i) => [i.id, i]));
const DAY = 86_400_000;
const t0 = new Date("2026-12-01T21:30:00Z");

/** Counting's templates without a code generator: the ones the AI writes variants for. */
const AI_TEMPLATES = [
  "f1.counting.empty",
  "f1.counting.saucers",
  "f1.counting.which-matchings",
  "f1.counting.disagree",
  "f1.counting.flock",
  "f1.counting.why-zero",
  "f1.counting.prove-through-fingers",
  "f1.counting.prove-not-seven-and-eight",
];

const STORIES = [
  "A gardener plants tulips along a winding path and wonders how many bulbs went into the ground",
  "Three friends share a bag of marbles at a picnic by the river and compare their piles afterwards",
  "A librarian shelves returned books one evening and keeps a tally on the back of an envelope",
];

let db: AppDb;
let close: () => Promise<void>;
const api = new FakeBatches();
/** Every variant the stand-in writer wrote, by its prompt. */
const written = new Map<string, { templateId: string; n: number }>();
/** Variants the stand-in checker should disagree with. */
const disagreeWith = new Set(["f1.counting.disagree#0", "f1.counting.prove-through-fingers#0"]);

function writerOutput(item: ItemInfo, n: number): Record<string, unknown> {
  const prompt = `${STORIES[n]}. Question ${item.id.split(".").at(-1)}, take ${n + 1}: what follows?`;
  written.set(prompt, { templateId: item.id, n });
  const base = {
    prompt,
    hints: ["Think about pairing things off."],
    solution: `A full worked solution for take ${n + 1}.`,
  };
  const spec = item.answer;
  if (spec.kind === "expression") return { ...base, expected: "3" };
  if (spec.kind === "word") return { ...base, expected: "tally", accept: ["tally mark"] };
  if (spec.kind === "choice")
    return {
      ...base,
      options: spec.options.map((o, i) => `${o} (take ${n + 1}, ${i})`),
      correct: spec.correct,
    };
  if (spec.kind === "written")
    return {
      ...base,
      guides: Object.fromEntries(spec.rubric.map((r) => [r.criterion, `Look for ${r.criterion}.`])),
      alternatives: [],
    };
  throw new Error(`No writer output for ${spec.kind}`);
}

function respond(request: SentRequest): Outcome {
  const { system, messages } = request.params;
  if (system === WRITER_INSTRUCTIONS) {
    const [templateId, rest] = request.custom_id.split("#");
    const n = Number(rest.split("-").at(-1));
    const item = byId.get(templateId)!;
    // One near copy of its template, and one failure, among the first night's work.
    if (templateId === "f1.counting.saucers" && n === 1) {
      return { json: { ...writerOutput(item, n), prompt: item.prompt } };
    }
    if (templateId === "f1.counting.empty" && n === 1) return { error: "Overloaded" };
    return { json: writerOutput(item, n) };
  }
  const content = messages[0].content;
  const [prompt, made] = [...written].find(([p]) => content.includes(p))!;
  const right = !disagreeWith.has(`${made.templateId}#${made.n}`);
  const spec = byId.get(made.templateId)!.answer;
  if (system === PROOF_CHECK_INSTRUCTIONS) {
    return {
      json: {
        reason: right ? "Sound." : "Step 2 does not follow.",
        statement_true: true,
        solution_valid: right,
      },
    };
  }
  expect(system).toBe(SOLVER_INSTRUCTIONS);
  expect(content).toContain(prompt);
  if (spec.kind === "expression")
    return { json: { working: "Count them.", answer_latex: right ? "3" : "4" } };
  if (spec.kind === "word")
    return { json: { working: "Name it.", answer_text: right ? "Tally" : "abacus" } };
  if (spec.kind === "choice") {
    const wrong = spec.options.findIndex((_, i) => !spec.correct.includes(i));
    return {
      json: { working: "Check each.", chosen: right ? [...spec.correct].reverse() : [wrong] },
    };
  }
  throw new Error(`No solver output for ${spec.kind}`);
}

const deps = (now: Date) => ({ client: api.client, db, items, now: () => now });
const variants = () => db.select().from(variant);
const statusCounts = async () => {
  const rows = await variants();
  return Object.fromEntries(
    ["unverified", "ready", "rejected"].map((s) => [s, rows.filter((r) => r.status === s).length]),
  );
};

beforeAll(async () => {
  ({ db, close } = await freshDatabase());
  api.respond = respond;
  const [row] = await db
    .insert(learner)
    .values({ passphraseHash: "$argon2id$v=19$m=19456,t=2,p=1$c2FsdA$aGFzaA" })
    .returning();
  // Past Practice ten days ago, with no recall yet: its first recall window, three days
  // after Practice, is open, so its recall questions need fresh variants.
  await db.insert(conceptState).values({
    learnerId: row.id,
    conceptId: "f1.counting",
    stability: 10,
    difficulty: 5,
    lastReviewedAt: new Date(t0.getTime() - 10 * DAY),
    practisedAt: new Date(t0.getTime() - 10 * DAY),
  });
}, 60_000);
afterAll(async () => close());

describe("the parts of the nightly job", () => {
  it("asks only for templates without a generator on ideas whose recall comes within three days", async () => {
    const wanted = await demand(db, counting, t0);
    expect(wanted.map((d) => d.templateId).sort()).toEqual([...AI_TEMPLATES].sort());
    expect(wanted.every((d) => d.want === PER_TEMPLATE)).toBe(true);
    // Weeks before it passed Practice, no recall was near.
    expect(await demand(db, counting, new Date(t0.getTime() - 30 * DAY))).toEqual([]);
  });

  it("reads a writer's variant, and says why one cannot be used", () => {
    const choice = byId.get("f1.addition.which-law")!;
    const good = writerOutput(choice, 2);
    const made = toVariant(choice, good);
    expect(typeof made).toBe("object");
    expect(toVariant(choice, { ...good, options: ["Just one"] })).toBe(
      "It has a different number of options.",
    );
    expect(toVariant(choice, { ...good, correct: [99] })).toBe(
      "Its correct options are out of range.",
    );
    expect(toVariant(choice, { ...good, correct: [] })).toBe(
      "Its correct options are out of range.",
    );
    // A choice of four with one right answer stays one.
    expect(toVariant(choice, { ...good, correct: [0, 1] })).toBe(
      "It does not meet its question's format.",
    );
    expect(toVariant(choice, { ...good, hints: ["a", "b", "c", "d"] })).toBe(
      "It has more than three hints.",
    );
    expect(toVariant(choice, { ...good, solution: "" })).toBe(
      "The question or solution is missing.",
    );

    const proof = byId.get("f1.counting.prove-through-fingers")!;
    const v = toVariant(proof, writerOutput(proof, 2));
    if (typeof v === "string" || v.answer.kind !== "written")
      throw new Error("Expected a written variant");
    // The template's anchors stay with the template; the guides are the writer's.
    expect(v.answer.anchors).toEqual([]);
    expect(v.answer.rubric[0].guide).toMatch(/^Look for /);
  });

  it("matches an independent solution however it is written", () => {
    const spec: AnswerSpec = { kind: "expression", expected: "3", form: "integer" };
    expect(agrees(spec, { answer_latex: "3" }).ok).toBe(true);
    expect(agrees(spec, { answer_latex: "4" })).toMatchObject({ ok: false });
    const choice: AnswerSpec = { kind: "choice", options: ["a", "b", "c"], correct: [0, 2] };
    expect(agrees(choice, { chosen: [2, 0] }).ok).toBe(true);
    expect(agrees(choice, { chosen: [0] }).ok).toBe(false);
    expect(agrees(choice, { chosen: [0, 1, 2] }).ok).toBe(false);
    const word: AnswerSpec = { kind: "word", expected: "straw man", accept: ["strawman"] };
    expect(agrees(word, { answer_text: "The Straw-man." }).ok).toBe(true);
    expect(agrees(word, { answer_text: "strawman" }).ok).toBe(true);
    expect(agrees(word, { answer_text: "red herring" })).toMatchObject({ ok: false });
  });

  it("reads a writer's word variant, with the other ways of writing it", () => {
    const template = {
      ...byId.get("f1.counting.saucers")!,
      answer: { kind: "word" as const, expected: "bijection", accept: [] },
    };
    const made = toVariant(template, {
      prompt: "What is a one-to-one matching of two collections called?",
      hints: ["Each thing is paired with exactly one."],
      solution: "Such a matching is called a bijection.",
      expected: " one-to-one correspondence ",
      accept: ["bijection", " "],
    });
    if (typeof made === "string") throw new Error(made);
    expect(made.answer).toEqual({
      kind: "word",
      expected: "one-to-one correspondence",
      accept: ["bijection"],
    });
  });
});

describe("the nightly job", () => {
  it("in a dry run, reports what it would ask for and sends and writes nothing", async () => {
    const report = await runNightly(deps(t0), { dryRun: true });
    expect(report).toMatchObject({
      dryRun: true,
      collected: [],
      stillRunning: 0,
      sent: { verify: { batchId: null, requests: 0 }, generate: { batchId: null, requests: 16 } },
    });
    expect(report.demand).toHaveLength(AI_TEMPLATES.length);
    expect(api.calls).toEqual([]);
    expect(await db.select().from(variantBatch)).toEqual([]);
    expect(await variants()).toEqual([]);
  });

  it("asks for variants in one batch, at half price, with structured output", async () => {
    const report = await runNightly(deps(t0));
    expect(report.sent.generate).toEqual({ batchId: "msgbatch_1", requests: 16 });
    expect(api.calls).toEqual(["POST /v1/messages/batches"]);
    const sent = api.batches[0].requests;
    expect(sent).toHaveLength(16);
    for (const r of sent) {
      expect(r.params.model).toBe(MODELS.sonnet);
      expect(r.params.max_tokens).toBe(ROUTES.variants.maxTokens);
      expect(r.params.system).toBe(WRITER_INSTRUCTIONS);
      expect(r.params.output_config.format.type).toBe("json_schema");
      expect(r.custom_id).toMatch(/^f1\.counting\.[a-z-]+#\d+-[01]$/);
    }
    const [batch] = await db.select().from(variantBatch);
    expect(batch).toMatchObject({
      id: "msgbatch_1",
      phase: "generate",
      status: "in_progress",
      requests: 16,
    });
    // What is on its way counts: the next run asks for nothing more.
    expect(await demand(db, counting, t0)).toEqual([]);
  });

  it("waits for a batch that has not ended", async () => {
    const report = await runNightly(deps(new Date(t0.getTime() + 60_000)));
    expect(report).toMatchObject({ stillRunning: 1, collected: [] });
    expect(report.sent.generate.requests).toBe(0);
    expect(api.batches).toHaveLength(1);
  });

  it("collects written variants, turns away near copies and failures, and sends the rest to be checked", async () => {
    api.end("msgbatch_1");
    const night2 = new Date(t0.getTime() + DAY);
    const report = await runNightly(deps(night2));
    expect(report.collected).toEqual([
      { batchId: "msgbatch_1", phase: "generate", accepted: 14, rejected: 2 },
    ]);
    expect(await statusCounts()).toEqual({ unverified: 14, ready: 0, rejected: 0 });

    // Every new variant goes to the independent check, by its own id.
    expect(report.sent.verify.requests).toBe(14);
    const check = api.batches[1];
    const ids = (await variants()).map((v) => v.id).sort();
    expect(check.requests.map((r) => r.custom_id).sort()).toEqual(ids);
    expect(check.requests.every((r) => r.params.system !== WRITER_INSTRUCTIONS)).toBe(true);
    const unverified = await db.select().from(variant).where(eq(variant.status, "unverified"));
    expect(unverified.every((v) => v.verifyBatchId === check.id && v.model === MODELS.sonnet)).toBe(
      true,
    );

    // The near copy and the failure leave two templates one short, and those are asked for again.
    expect(report.demand.map((d) => d.templateId).sort()).toEqual([
      "f1.counting.empty",
      "f1.counting.saucers",
    ]);
    expect(report.sent.generate.requests).toBe(2);

    // Each answer that came back is recorded as background spending.
    const usage = await db.select().from(aiUsage).where(eq(aiUsage.purpose, "variants"));
    expect(usage).toHaveLength(15);
    expect(usage.every((u) => u.batch && u.learnerId === null)).toBe(true);
  });

  it("makes checked variants ready and discards those the independent check disagrees with", async () => {
    api.end(api.batches[1].id);
    const report = await runNightly(deps(new Date(t0.getTime() + 2 * DAY)));
    expect(report.collected).toContainEqual({
      batchId: api.batches[1].id,
      phase: "verify",
      accepted: 12,
      rejected: 2,
    });
    expect(await statusCounts()).toEqual({ unverified: 0, ready: 12, rejected: 2 });
    const rejected = await db.select().from(variant).where(eq(variant.status, "rejected"));
    expect(rejected.map((v) => v.templateId).sort()).toEqual([
      "f1.counting.disagree",
      "f1.counting.prove-through-fingers",
    ]);
    expect(rejected.find((v) => v.templateId === "f1.counting.disagree")!.reason).toBe(
      "The independent solution gave 4, not 3.",
    );
    expect(rejected.find((v) => v.templateId === "f1.counting.prove-through-fingers")!.reason).toBe(
      "Step 2 does not follow.",
    );
    const ready = await db
      .select()
      .from(variant)
      .where(and(eq(variant.status, "ready"), eq(variant.templateId, "f1.counting.why-zero")));
    expect(ready).toHaveLength(2);
    expect(ready.every((v) => v.verifiedAt?.getTime() === t0.getTime() + 2 * DAY)).toBe(true);
  });

  it("keeps asking for what it needs however much the month has cost: there is no cap", async () => {
    await db.insert(aiUsage).values({
      learnerId: null,
      purpose: "variants",
      model: MODELS.sonnet,
      inputTokens: 0,
      outputTokens: 0,
      costUsd: "10000",
      batch: true,
      createdAt: new Date(t0.getTime() + 2 * DAY),
    });
    const at = new Date(t0.getTime() + 2 * DAY + 60_000);
    // A second idea falls due within three days, so there is something new to ask for.
    const [other] = await db
      .insert(learner)
      .values({ passphraseHash: "$argon2id$v=19$m=19456,t=2,p=1$c2FsdA$aGFzaA" })
      .returning();
    await db.insert(conceptState).values({
      learnerId: other.id,
      conceptId: "f1.statements",
      stability: 10,
      difficulty: 5,
      lastReviewedAt: new Date(at.getTime() - 10 * DAY),
      practisedAt: new Date(at.getTime() - 10 * DAY),
    });
    const wanted = await runNightly(deps(at), { dryRun: true });
    const before = api.batches.length;
    const report = await runNightly(deps(at));
    expect(report).not.toHaveProperty("paused");
    expect(report.sent.generate.requests).toBeGreaterThan(0);
    expect(report.sent.generate.requests).toBe(wanted.sent.generate.requests);
    expect(report.sent.verify.requests).toBe(wanted.sent.verify.requests);
    expect(api.batches.length).toBeGreaterThan(before);
  });

  it("retires variants written before their question was rewritten, and never checks them", async () => {
    const at = new Date(t0.getTime() + 3 * DAY);
    const readyBefore = (await statusCounts()).ready;
    // Written when Saucers, now a typed word, was a choice of three.
    const old = {
      templateId: "f1.counting.saucers",
      concept: "f1.counting",
      answer: { kind: "choice", options: ["Cups", "Saucers", "Neither"], correct: [1] },
      hints: [],
      solution: "There are more saucers: one is left over.",
      model: MODELS.sonnet,
      createdAt: t0,
    };
    await db.insert(variant).values([
      { ...old, prompt: "Old ready variant.", fingerprint: "old-ready", status: "ready" },
      { ...old, prompt: "Old waiting variant.", fingerprint: "old-waiting", status: "unverified" },
    ]);
    // A dry run counts them and changes nothing.
    expect(await retireStale(db, items, true)).toBe(2);
    expect((await statusCounts()).ready).toBe(readyBefore + 1);

    const report = await runNightly(deps(at));
    expect(report.retired).toBe(2);
    const rows = await db
      .select()
      .from(variant)
      .where(eq(variant.templateId, "f1.counting.saucers"));
    const stale = rows.filter((r) => r.fingerprint.startsWith("old-"));
    expect(stale.map((r) => r.status)).toEqual(["retired", "retired"]);
    expect(stale.every((r) => r.verifyBatchId === null)).toBe(true);
    // Variants written for the question as it is now stay ready.
    expect((await statusCounts()).ready).toBe(readyBefore);
  });
});
