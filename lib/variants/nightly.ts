/**
 * The nightly variant run. Templates with a generator in code never need it;
 * for the rest (proofs, concepts, philosophy), Claude Sonnet 5.5 writes fresh
 * variants through the Message Batches API at half price, and a second,
 * independent pass solves each one. A variant whose answer does not match is
 * discarded, and one too close to a question already written is turned away.
 *
 * Each run, in order:
 * 1. collects every batch that has ended: new variants are checked for shape
 *    and closeness and wait for their independent check; checked ones are
 *    made ready or rejected;
 * 2. sends every variant still waiting to be checked, in one batch;
 * 3. works out which templates the next three days of reviews will need,
 *    and asks for variants for those short of the pool, in one batch.
 *
 * A dry run does no writing and sends nothing: it reports what it would do.
 * Axiom has no spending cap (Arnav's choice, as in Bedrock), so nothing
 * pauses the run; MAX_PER_NIGHT keeps each night small. Free of Next.js:
 * the client, database and content are passed in.
 */
import type Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type { BetaMessage } from "@anthropic-ai/sdk/resources/beta/messages/messages";
import { and, eq, inArray, isNull } from "drizzle-orm";
import type { z } from "zod";
import { ROUTES, type Effort } from "@/lib/ai/models";
import { costOfUsage } from "@/lib/ai/pricing";
import { recordUsage } from "@/lib/ai/usage";
import { answerSpecSchema, type AnswerSpec, type WrittenSpec } from "@/lib/assess/answers";
import { checkAnswer } from "@/lib/assess/check";
import { fingerprint, tooClose } from "@/lib/assess/variants/fingerprint";
import { variantFits } from "@/lib/assess/variants/fresh";
import { hasGenerator } from "@/lib/assess/variants/generators";
import type { ItemInfo } from "@/lib/content/load";
import { conceptState, learner, variant, variantBatch } from "@/lib/db/schema";
import type { AppDb } from "@/lib/db/types";
import { RECALL, recallState } from "@/lib/learn/ladder";
import { MASTERY, memoryNow, type Memory } from "@/lib/learn/mastery";
import { loadRecallAnswers } from "@/lib/learn/recall-answers";
import { DEFAULT_TIME_ZONE, isTimeZone } from "@/lib/learn/time";
import {
  AI_KINDS,
  PROOF_CHECK_INSTRUCTIONS,
  questionBlock,
  solverFormat,
  SOLVER_INSTRUCTIONS,
  templateBlock,
  variantWrittenSpec,
  WRITER_INSTRUCTIONS,
  writerFormat,
} from "./prompts";

/** Reviews this far ahead have their questions ready, so recall never waits on the AI. */
export const POOL_DAYS = 3;
/** Ready or waiting variants wanted per template due in that time. */
export const PER_TEMPLATE = 2;
/** At most this many variants are asked for in one night. */
export const MAX_PER_NIGHT = 30;

const DAY = 86_400_000;

export type NightlyDeps = {
  client: Anthropic;
  db: AppDb;
  items: ItemInfo[];
  /** The lesson the learner is on, to set new questions in where it fits. */
  currentTopic?: string | null;
  now?: () => Date;
};

export type NightlyReport = {
  dryRun: boolean;
  collected: Array<{
    batchId: string;
    phase: "generate" | "verify";
    accepted: number;
    rejected: number;
  }>;
  stillRunning: number;
  /** Variants retired because their question has since been rewritten. */
  retired: number;
  /** Templates short of variants for the next three days of reviews, and how many each needs. */
  demand: Array<{ templateId: string; want: number }>;
  sent: {
    verify: { batchId: string | null; requests: number };
    generate: { batchId: string | null; requests: number };
  };
};

type BatchRequest = {
  custom_id: string;
  params: {
    model: string;
    max_tokens: number;
    system: string;
    messages: Array<{ role: "user"; content: string }>;
    output_config: {
      effort: Effort;
      format: { type: "json_schema"; schema: Record<string, unknown> };
    };
  };
};

function request(
  customId: string,
  system: string,
  content: string,
  format: z.ZodType,
): BatchRequest {
  const route = ROUTES.variants;
  const { schema } = betaZodOutputFormat(format as z.ZodObject);
  return {
    custom_id: customId,
    params: {
      model: route.model,
      max_tokens: route.maxTokens,
      system,
      messages: [{ role: "user", content }],
      output_config: { effort: route.effort, format: { type: "json_schema", schema } },
    },
  };
}

const textOf = (m: BetaMessage) =>
  m.content
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("");

function parseJson(format: z.ZodType, m: BetaMessage): Record<string, unknown> | null {
  if (m.stop_reason !== "end_turn") return null;
  try {
    const r = format.safeParse(JSON.parse(textOf(m)));
    return r.success ? (r.data as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** Turns what the writer returned into a variant's parts, or says why it cannot be used. */
export function toVariant(
  item: ItemInfo,
  out: Record<string, unknown>,
): { prompt: string; answer: AnswerSpec; hints: string[]; solution: string } | string {
  const prompt = String(out.prompt ?? "").trim();
  const hints = (out.hints as string[] | undefined)?.map((h) => h.trim()).filter(Boolean) ?? [];
  const solution = String(out.solution ?? "").trim();
  if (prompt.length < 10 || solution.length < 10) return "The question or solution is missing.";
  if (hints.length > 3) return "It has more than three hints.";
  let answer: AnswerSpec;
  const spec = item.answer;
  if (spec.kind === "expression") {
    answer = { ...spec, expected: String(out.expected ?? "").trim() };
  } else if (spec.kind === "word") {
    const accept = ((out.accept as string[] | undefined) ?? [])
      .map((a) => a.trim())
      .filter(Boolean);
    answer = { kind: "word", expected: String(out.expected ?? "").trim(), accept };
  } else if (spec.kind === "choice") {
    const options = (out.options as string[] | undefined) ?? [];
    const correct = (out.correct as number[] | undefined) ?? [];
    if (options.length !== spec.options.length) return "It has a different number of options.";
    if (correct.length === 0 || correct.some((i) => i < 0 || i >= options.length)) {
      return "Its correct options are out of range.";
    }
    answer = { ...spec, options, correct };
  } else if (spec.kind === "written") {
    return {
      prompt,
      hints,
      solution,
      answer: variantWrittenSpec(
        spec,
        out.guides as Record<string, string>,
        (out.alternatives as string[]) ?? [],
      ),
    };
  } else {
    return "Variants of this kind come from code.";
  }
  const parsed = answerSpecSchema.safeParse(answer);
  if (!parsed.success) return `Its answer does not fit: ${parsed.error.issues[0]?.message}`;
  if (!variantFits(item, parsed.data)) return "It does not meet its question's format.";
  return { prompt, answer: parsed.data, hints, solution };
}

/** Whether the independent solution agrees with the variant's answer. */
export function agrees(
  spec: AnswerSpec,
  solved: Record<string, unknown>,
): { ok: boolean; why: string } {
  if (spec.kind === "expression") {
    const latex = String(solved.answer_latex ?? "");
    const r = checkAnswer(spec, { kind: "expression", latex });
    return r.correct
      ? { ok: true, why: "The independent solution gave the same answer." }
      : { ok: false, why: `The independent solution gave ${latex}, not ${spec.expected}.` };
  }
  if (spec.kind === "word") {
    const text = String(solved.answer_text ?? "");
    const r = checkAnswer(spec, { kind: "word", text });
    return r.correct
      ? { ok: true, why: "The independent solution gave the same answer." }
      : { ok: false, why: `The independent solution gave "${text}", not "${spec.expected}".` };
  }
  if (spec.kind === "choice") {
    const chosen = [...new Set(solved.chosen as number[])].sort();
    const correct = [...spec.correct].sort();
    const same = chosen.length === correct.length && chosen.every((c, i) => c === correct[i]);
    return same
      ? { ok: true, why: "The independent solution chose the same options." }
      : { ok: false, why: `The independent solution chose ${chosen.join(", ") || "nothing"}.` };
  }
  if (spec.kind === "written") {
    const ok = solved.statement_true === true && solved.solution_valid === true;
    return { ok, why: String(solved.reason ?? "") || (ok ? "Checked." : "The check failed.") };
  }
  return { ok: false, why: "Variants of this kind come from code." };
}

/**
 * Templates without a generator on ideas whose recall comes within the pool
 * window: a recall window (lib/learn/ladder.ts) that is open or opens in the
 * next three days, or, past Recall, a spaced review that falls due by then.
 * Every recall question is fresh, so these are the ideas that need new ones.
 */
export async function demand(
  db: AppDb,
  items: ItemInfo[],
  now: Date,
): Promise<Array<{ templateId: string; want: number }>> {
  const horizon = new Date(now.getTime() + POOL_DAYS * DAY);
  const states = (await db.select().from(conceptState)).filter((s) => s.practisedAt);
  const learners = [...new Set(states.map((s) => s.learnerId))];
  const [zones, answers] = await Promise.all([
    learners.length
      ? db
          .select({ id: learner.id, settings: learner.settings })
          .from(learner)
          .where(inArray(learner.id, learners))
      : Promise.resolve([]),
    Promise.all(learners.map(async (id) => [id, await loadRecallAnswers(db, id)] as const)),
  ]);
  const zoneOf = new Map(
    zones.map((z) => [
      z.id,
      z.settings?.timeZone && isTimeZone(z.settings.timeZone)
        ? z.settings.timeZone
        : DEFAULT_TIME_ZONE,
    ]),
  );
  const recallOf = new Map(answers);
  const due = new Set(
    states
      .filter((s) => {
        const recall = recallState(
          s.practisedAt,
          recallOf.get(s.learnerId)?.get(s.conceptId) ?? [],
          zoneOf.get(s.learnerId) ?? DEFAULT_TIME_ZONE,
        );
        if (recall.passed < RECALL.needed) {
          return !!recall.nextFrom && recall.nextFrom.getTime() <= horizon.getTime();
        }
        // Past Recall: the same test the plan uses for "due", at the far end of the window.
        if (!s.lastReviewedAt || s.stability === null) return false;
        const memory: Memory = {
          stability: s.stability,
          difficulty: s.difficulty ?? 5,
          lastReviewedAt: s.lastReviewedAt,
        };
        return memoryNow(memory, horizon) <= MASTERY.reviewAt;
      })
      .map((s) => s.conceptId),
  );
  // A template whose variants could not be served in its format (a quick question that
  // needs its own named mistakes for four options) gets none.
  const wanted = items.filter(
    (i) =>
      due.has(i.concept) &&
      !hasGenerator(i.id) &&
      AI_KINDS.has(i.answer.kind) &&
      variantFits(i, i.answer),
  );
  if (wanted.length === 0) return [];

  const [have, out] = await Promise.all([
    db
      .select({ templateId: variant.templateId })
      .from(variant)
      .where(
        and(
          inArray(
            variant.templateId,
            wanted.map((i) => i.id),
          ),
          inArray(variant.status, ["unverified", "ready"]),
        ),
      ),
    db
      .select()
      .from(variantBatch)
      .where(and(eq(variantBatch.status, "in_progress"), eq(variantBatch.phase, "generate"))),
  ]);
  const count = new Map<string, number>();
  for (const v of have) count.set(v.templateId, (count.get(v.templateId) ?? 0) + 1);
  for (const b of out) for (const t of b.templateIds) count.set(t, (count.get(t) ?? 0) + 1);
  return wanted
    .map((i) => ({ templateId: i.id, want: Math.max(0, PER_TEMPLATE - (count.get(i.id) ?? 0)) }))
    .filter((d) => d.want > 0);
}

async function record(db: AppDb, m: BetaMessage, now: Date) {
  const { usd, tokens } = costOfUsage(m.model, m.usage, true);
  await recordUsage(
    db,
    {
      learnerId: null,
      purpose: "variants",
      model: m.model,
      tokens,
      costUsd: usd,
      batch: true,
      requestId: m.id,
    },
    now,
  );
}

/** Retires every waiting or ready variant that no longer fits its question, and counts them. */
export async function retireStale(db: AppDb, items: ItemInfo[], dryRun = false): Promise<number> {
  const byId = new Map(items.map((i) => [i.id, i]));
  const live = await db
    .select({ id: variant.id, templateId: variant.templateId, answer: variant.answer })
    .from(variant)
    .where(inArray(variant.status, ["unverified", "ready"]));
  const stale = live
    .filter((v) => {
      const item = byId.get(v.templateId);
      return item && !variantFits(item, v.answer as AnswerSpec);
    })
    .map((v) => v.id);
  if (stale.length && !dryRun) {
    await db
      .update(variant)
      .set({ status: "retired", reason: "Its question was rewritten since it was written." })
      .where(inArray(variant.id, stale));
  }
  return stale.length;
}

/** Reads an ended generate batch: each variant is checked for shape and closeness, then waits. */
async function collectGenerated(deps: NightlyDeps, batchId: string, now: Date) {
  const { client, db, items } = deps;
  const byId = new Map(items.map((i) => [i.id, i]));
  let accepted = 0;
  let rejected = 0;
  for await (const r of await client.beta.messages.batches.results(batchId)) {
    if (r.result.type !== "succeeded") {
      rejected++;
      continue;
    }
    const message = r.result.message;
    await record(db, message, now);
    const item = byId.get(r.custom_id.split("#")[0]);
    const format = item ? writerFormat(item.answer) : null;
    const out = item && format ? parseJson(format, message) : null;
    const made =
      item && out ? toVariant(item, out as Record<string, unknown>) : "It could not be read.";
    if (typeof made === "string" || !item) {
      rejected++;
      continue;
    }
    const print = fingerprint(made.prompt, made.answer);
    const siblings = await db
      .select({ prompt: variant.prompt })
      .from(variant)
      .where(eq(variant.templateId, item.id));
    if (
      tooClose(made.prompt, item.prompt) ||
      siblings.some((s) => tooClose(made.prompt, s.prompt))
    ) {
      rejected++;
      continue;
    }
    const inserted = await db
      .insert(variant)
      .values({
        templateId: item.id,
        concept: item.concept,
        prompt: made.prompt,
        answer: made.answer,
        hints: made.hints,
        solution: made.solution,
        fingerprint: print,
        status: "unverified",
        model: message.model,
        batchId,
        createdAt: now,
      })
      .onConflictDoNothing()
      .returning({ id: variant.id });
    if (inserted.length) accepted++;
    else rejected++;
  }
  return { accepted, rejected };
}

/** Reads an ended verify batch: a variant whose independent answer matches becomes ready. */
async function collectVerified(deps: NightlyDeps, batchId: string, now: Date) {
  const { client, db } = deps;
  let accepted = 0;
  let rejected = 0;
  for await (const r of await client.beta.messages.batches.results(batchId)) {
    const [v] = await db.select().from(variant).where(eq(variant.id, r.custom_id));
    if (!v || v.status !== "unverified") continue;
    let verdict = { ok: false, why: "The independent check did not finish." };
    if (r.result.type === "succeeded") {
      await record(db, r.result.message, now);
      const spec = v.answer as AnswerSpec;
      const format = solverFormat(spec);
      const solved = format ? parseJson(format, r.result.message) : null;
      verdict = solved
        ? agrees(spec, solved as Record<string, unknown>)
        : { ok: false, why: "The independent check could not be read." };
    }
    await db
      .update(variant)
      .set({ status: verdict.ok ? "ready" : "rejected", reason: verdict.why, verifiedAt: now })
      .where(eq(variant.id, v.id));
    if (verdict.ok) accepted++;
    else rejected++;
  }
  return { accepted, rejected };
}

export async function runNightly(
  deps: NightlyDeps,
  opts: { dryRun?: boolean } = {},
): Promise<NightlyReport> {
  const dryRun = opts.dryRun ?? false;
  const now = (deps.now ?? (() => new Date()))();
  const { client, db, items } = deps;
  const report: NightlyReport = {
    dryRun,
    collected: [],
    stillRunning: 0,
    retired: 0,
    demand: [],
    sent: { verify: { batchId: null, requests: 0 }, generate: { batchId: null, requests: 0 } },
  };

  // 1. Collect what has ended.
  const open = await db.select().from(variantBatch).where(eq(variantBatch.status, "in_progress"));
  for (const b of open) {
    if (dryRun) {
      report.stillRunning++;
      continue;
    }
    const remote = await client.beta.messages.batches.retrieve(b.id);
    if (remote.processing_status !== "ended") {
      report.stillRunning++;
      continue;
    }
    const counts =
      b.phase === "generate"
        ? await collectGenerated(deps, b.id, now)
        : await collectVerified(deps, b.id, now);
    await db
      .update(variantBatch)
      .set({ status: "collected", collectedAt: now })
      .where(eq(variantBatch.id, b.id));
    report.collected.push({ batchId: b.id, phase: b.phase, ...counts });
  }

  // 2. Retire variants written for a question before it was rewritten: they are never served.
  report.retired = await retireStale(db, items, dryRun);

  // 3. Check every variant still waiting, independently.
  const waiting = await db
    .select()
    .from(variant)
    .where(and(eq(variant.status, "unverified"), isNull(variant.verifyBatchId)));
  const verifyRequests = waiting.flatMap((v) => {
    const spec = v.answer as AnswerSpec;
    const format = solverFormat(spec);
    if (!format) return [];
    const written = spec.kind === "written";
    const content = written
      ? `${questionBlock(v.prompt, spec)}\n\n<worked_solution>\n${v.solution}\n</worked_solution>`
      : questionBlock(v.prompt, spec);
    return [
      request(v.id, written ? PROOF_CHECK_INSTRUCTIONS : SOLVER_INSTRUCTIONS, content, format),
    ];
  });
  report.sent.verify.requests = verifyRequests.length;
  if (verifyRequests.length && !dryRun) {
    const batch = await client.beta.messages.batches.create({ requests: verifyRequests });
    await db.insert(variantBatch).values({
      id: batch.id,
      phase: "verify",
      status: "in_progress",
      requests: verifyRequests.length,
      templateIds: [...new Set(waiting.map((v) => v.templateId))],
      createdAt: now,
    });
    await db
      .update(variant)
      .set({ verifyBatchId: batch.id })
      .where(
        inArray(
          variant.id,
          verifyRequests.map((r) => r.custom_id),
        ),
      );
    report.sent.verify.batchId = batch.id;
  }

  // 4. Ask for what the next three days of reviews will need.
  report.demand = await demand(db, items, now);
  const byId = new Map(items.map((i) => [i.id, i]));
  const generateRequests = report.demand
    .flatMap((d) =>
      Array.from({ length: d.want }, (_, n) => ({ item: byId.get(d.templateId)!, n })),
    )
    .slice(0, MAX_PER_NIGHT)
    .flatMap(({ item, n }) => {
      const format = writerFormat(item.answer);
      if (!format) return [];
      return [
        request(
          `${item.id}#${now.getTime()}-${n}`,
          WRITER_INSTRUCTIONS,
          templateBlock(item, deps.currentTopic ?? null),
          format,
        ),
      ];
    });
  report.sent.generate.requests = generateRequests.length;
  if (generateRequests.length && !dryRun) {
    const batch = await client.beta.messages.batches.create({ requests: generateRequests });
    await db.insert(variantBatch).values({
      id: batch.id,
      phase: "generate",
      status: "in_progress",
      requests: generateRequests.length,
      templateIds: generateRequests.map((r) => r.custom_id.split("#")[0]),
      createdAt: now,
    });
    report.sent.generate.batchId = batch.id;
  }
  return report;
}

export type { WrittenSpec };
