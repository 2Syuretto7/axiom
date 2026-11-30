/**
 * The AI layer: model routing, the price of every call, the spending caps,
 * and recorded API responses replayed through the real SDK.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { z } from "zod";
import { SPEND, mayCall, monthOf, spendState } from "@/lib/ai/budget";
import {
  AiRefusal,
  AiTruncated,
  AiUnavailable,
  callClaude,
  FALLBACK_BETA,
  SpendLimitReached,
} from "@/lib/ai/call";
import { MODELS, PURPOSES, ROUTES } from "@/lib/ai/models";
import { costOf, costOfUsage, PRICES, UNKNOWN_PRICE } from "@/lib/ai/pricing";
import {
  currentSpend,
  liftHardStop,
  recordUsage,
  spendByPurpose,
  spentThisMonth,
} from "@/lib/ai/usage";
import { aiUsage, learner } from "@/lib/db/schema";
import type { AppDb } from "@/lib/db/types";
import { loadFixture, replayClient } from "../support/anthropic-replay";
import { freshDatabase } from "../support/pglite";

const zero = { input: 0, output: 0, cacheRead: 0, cacheWrite5m: 0, cacheWrite1h: 0 };

describe("routing", () => {
  it("sends each job to the model and effort in the plan", () => {
    expect(ROUTES.grading).toMatchObject({ model: MODELS.opus, effort: "high" });
    expect(ROUTES.capstone_grading).toMatchObject({ model: MODELS.opus, effort: "max" });
    expect(ROUTES.tutor).toMatchObject({ model: MODELS.sonnet, effort: "low" });
    expect(ROUTES.variants).toMatchObject({ model: MODELS.sonnet, effort: "medium" });
    for (const p of ["intent", "leak_check", "bridge"] as const)
      expect(ROUTES[p]).toMatchObject({ model: MODELS.haiku, effort: "low" });
  });

  it("knows the price of every model it routes to", () => {
    for (const p of PURPOSES) expect(PRICES[ROUTES[p].model]).toBeDefined();
  });

  it("pauses only background work at the soft cap", () => {
    const background = PURPOSES.filter((p) => ROUTES[p].background);
    expect(background.sort()).toEqual(["bridge", "variants"]);
  });
});

describe("prices", () => {
  it("charge input, output and cache at list price", () => {
    expect(costOf(MODELS.opus, { ...zero, input: 1_000_000 })).toBeCloseTo(4);
    expect(costOf(MODELS.opus, { ...zero, output: 1_000_000 })).toBeCloseTo(20);
    expect(costOf(MODELS.opus, { ...zero, cacheRead: 1_000_000 })).toBeCloseTo(0.2);
    expect(costOf(MODELS.sonnet, { ...zero, cacheWrite5m: 1_000_000 })).toBeCloseTo(2.5);
    expect(costOf(MODELS.sonnet, { ...zero, cacheWrite1h: 1_000_000 })).toBeCloseTo(4);
    expect(costOf(MODELS.haiku, { ...zero, input: 100_000, output: 1_000_000 })).toBeCloseTo(0.51);
  });

  it("halve for batches", () => {
    const t = { ...zero, input: 10_000, output: 2_000 };
    expect(costOf(MODELS.sonnet, t, true)).toBeCloseTo(costOf(MODELS.sonnet, t) / 2);
  });

  it("charge Haiku's long-context rate past 100,000 prompt tokens", () => {
    expect(costOf(MODELS.haiku, { ...zero, input: 100_000 })).toBeCloseTo(0.01);
    expect(costOf(MODELS.haiku, { ...zero, input: 100_001 })).toBeCloseTo(0.0500005);
  });

  it("never under-count an unknown model", () => {
    const t = { ...zero, input: 1_000_000, output: 1_000_000 };
    expect(costOf("claude-something-new", t)).toBe(UNKNOWN_PRICE.input + UNKNOWN_PRICE.output);
    for (const p of Object.values(PRICES)) expect(p.input + p.output).toBeLessThanOrEqual(60);
  });

  it("price each model that ran when a fallback took over", () => {
    const { usd, tokens } = costOfUsage(
      MODELS.opus,
      loadFixture("grading-refused").message.usage as never,
    );
    const opus = costOf(MODELS.opus, { ...zero, input: 2300, output: 40 });
    const fallback = costOf("claude-opus-4-8", { ...zero, input: 2300, output: 12 });
    expect(usd).toBeCloseTo(opus + fallback, 10);
    expect(tokens).toMatchObject({ input: 4600, output: 52 });
  });

  it("keep a month at the planned pace under the soft cap", () => {
    // The plan's assumed monthly volumes, with typical token counts per call.
    const month =
      150 * costOf(MODELS.opus, { ...zero, input: 2_000, cacheRead: 3_000, output: 3_000 }) +
      3 * costOf(MODELS.opus, { ...zero, input: 20_000, output: 12_000 }) +
      450 * costOf(MODELS.sonnet, { ...zero, input: 500, cacheRead: 2_000, output: 900 }) +
      300 * costOf(MODELS.sonnet, { ...zero, input: 4_000, output: 2_500 }, true) +
      900 * costOf(MODELS.haiku, { ...zero, input: 700, cacheRead: 1_500, output: 600 });
    expect(month).toBeGreaterThan(10);
    expect(month).toBeLessThan(SPEND.softCapUsd * SPEND.warnFraction);
  });
});

describe("caps", () => {
  it("warn at 80 per cent, pause background work at the soft cap, stop at the hard stop", () => {
    expect(spendState(0, false)).toBe("ok");
    expect(spendState(23.99, false)).toBe("ok");
    expect(spendState(24, false)).toBe("warning");
    expect(spendState(30, false)).toBe("paused");
    expect(spendState(45, false)).toBe("stopped");
    expect(spendState(45, true)).toBe("paused");
  });

  it("let the tutor and grading run when background work pauses", () => {
    expect(mayCall("tutor", "paused")).toBe(true);
    expect(mayCall("grading", "paused")).toBe(true);
    expect(mayCall("grading", "paused", true)).toBe(false);
    expect(mayCall("variants", "paused")).toBe(false);
    for (const p of PURPOSES) expect(mayCall(p, "stopped")).toBe(false);
    for (const p of PURPOSES) expect(mayCall(p, "warning")).toBe(true);
  });

  it("count months in UTC", () => {
    expect(monthOf(new Date("2026-11-30T23:59:59Z"))).toBe("2026-11");
    expect(monthOf(new Date("2026-12-01T00:00:00Z"))).toBe("2026-12");
  });
});

describe("calls", () => {
  let db: AppDb;
  let close: () => Promise<void>;
  let learnerId: string;
  let clock = new Date("2026-11-10T12:00:00Z");
  const now = () => clock;

  beforeAll(async () => {
    ({ db, close } = await freshDatabase());
    const [row] = await db
      .insert(learner)
      .values({ passphraseHash: "$argon2id$v=19$m=19456,t=2,p=1$c2FsdA$aGFzaA" })
      .returning();
    learnerId = row.id;
  }, 60_000);
  afterAll(async () => close());
  beforeEach(async () => {
    await db.delete(aiUsage);
    clock = new Date("2026-11-10T12:00:00Z");
  });

  it("cache the fixed instructions, ask for the route's effort, and fall back on a decline", async () => {
    const fixtures = [loadFixture("tutor-hint"), loadFixture("tutor-hint-cached")];
    const { client, seen } = replayClient(fixtures);
    const said = fixtures.map((f) => f.message.content.map((b) => String(b.text ?? "")).join(""));
    const req = {
      purpose: "tutor" as const,
      learnerId,
      instructions: "You are Axiom's tutor. Give hints, never the answer.",
      context: "The lesson: Counting.",
      messages: [{ role: "user" as const, content: "How many posts are there?" }],
    };
    const first = await callClaude({ client, db, now }, req);
    expect(first.text).toBe(said[0]);
    const second = await callClaude({ client, db, now }, req);
    expect(second.text).toBe(said[1]);

    const [body] = seen.map((s) => s.body);
    expect(seen[0].url).toContain("/v1/messages");
    expect(body).toMatchObject({
      model: MODELS.sonnet,
      stream: true,
      fallbacks: "default",
      output_config: { effort: "low" },
      system: [
        { type: "text", cache_control: { type: "ephemeral" } },
        { type: "text", text: "The lesson: Counting.", cache_control: { type: "ephemeral" } },
      ],
    });
    expect(body).not.toHaveProperty("thinking");
    expect(body).not.toHaveProperty("temperature");
    expect(seen[0].headers.get("anthropic-beta")).toContain(FALLBACK_BETA);
    expect(seen[0].headers.get("authorization")).toBe("Bearer test-key-not-real");
    expect(seen[0].headers.get("anthropic-version")).toBeTruthy();

    // The second call reads the cache the first one wrote, and costs less.
    expect(second.costUsd).toBeLessThan(first.costUsd);
    const rows = await db.select().from(aiUsage);
    const usage = fixtures.map((f) => f.message.usage as Record<string, number>);
    expect(rows.map((r) => [r.purpose, r.model, r.cacheReadTokens, r.cacheWriteTokens])).toEqual(
      usage.map((u) => [
        "tutor",
        MODELS.sonnet,
        u.cache_read_input_tokens,
        u.cache_creation_input_tokens,
      ]),
    );
    expect(usage[1].cache_read_input_tokens).toBeGreaterThan(0);
    expect(await spentThisMonth(db, clock)).toBeCloseTo(first.costUsd + second.costUsd, 6);
  });

  it("return structured output parsed against its schema", async () => {
    const fixture = loadFixture("grading-structured");
    const { client, seen } = replayClient([fixture]);
    const schema = z.object({
      score: z.number().min(0).max(1),
      criteria: z.array(z.object({ id: z.string(), met: z.boolean(), note: z.string() })),
    });
    const r = await callClaude(
      { client, db, now },
      {
        purpose: "grading",
        learnerId,
        instructions: "Grade the proof against the rubric.",
        messages: [{ role: "user", content: "The proof." }],
        format: schema,
      },
    );
    const json = fixture.message.content.find((b) => b.type === "text")!.text as string;
    expect(r.parsed).toEqual(JSON.parse(json));
    expect(schema.parse(r.parsed)).toEqual(r.parsed);
    expect(seen[0].body).toMatchObject({
      model: MODELS.opus,
      output_config: { effort: "high", format: { type: "json_schema" } },
    });
  });

  it("send no fallback to Haiku, which has none", async () => {
    const { client, seen } = replayClient([loadFixture("intent")]);
    const r = await callClaude(
      { client, db, now },
      {
        purpose: "intent",
        instructions: "Classify the question.",
        messages: [{ role: "user", content: "Why does order not matter?" }],
        format: z.object({
          intent: z.enum(["current_question", "lesson_theory", "future_concept", "other"]),
        }),
      },
    );
    expect(r.parsed?.intent).toMatch(/^(current_question|lesson_theory|future_concept|other)$/);
    expect(seen[0].body).not.toHaveProperty("fallbacks");
    expect(seen[0].headers.get("anthropic-beta") ?? "").not.toContain(FALLBACK_BETA);
  });

  it("record the cost of a refusal, then say so", async () => {
    const { client } = replayClient([loadFixture("grading-refused")]);
    const call = callClaude(
      { client, db, now },
      { purpose: "grading", instructions: "Grade.", messages: [{ role: "user", content: "x" }] },
    );
    await expect(call).rejects.toBeInstanceOf(AiRefusal);
    await expect(call).rejects.toMatchObject({ category: "cyber" });
    const [row] = await db.select().from(aiUsage);
    expect(row).toMatchObject({ purpose: "grading", model: "claude-opus-4-8", inputTokens: 4600 });
    expect(Number(row.costUsd)).toBeGreaterThan(0);
  });

  it("say when an answer was cut off, and when the API fails", async () => {
    const { client } = replayClient([
      loadFixture("truncated"),
      { status: 500, error: "api_error" },
    ]);
    const req = {
      purpose: "tutor" as const,
      instructions: "Hint.",
      messages: [{ role: "user" as const, content: "x" }],
    };
    await expect(callClaude({ client, db, now }, req)).rejects.toBeInstanceOf(AiTruncated);
    await expect(callClaude({ client, db, now }, req)).rejects.toBeInstanceOf(AiUnavailable);
    expect((await db.select().from(aiUsage)).length).toBe(1);
  });

  it("pause background work at the soft cap and stop everything at the hard stop", async () => {
    // A runaway loop of USD 1 calls.
    const { client, seen } = replayClient(
      Array.from({ length: 60 }, () => loadFixture("expensive")),
    );
    const call = (purpose: "variants" | "tutor") =>
      callClaude(
        { client, db, now },
        { purpose, instructions: "Work.", messages: [{ role: "user", content: "x" }] },
      );

    let made = 0;
    for (;;) {
      try {
        await call("variants");
        made++;
      } catch (e) {
        expect(e).toBeInstanceOf(SpendLimitReached);
        expect((e as SpendLimitReached).state).toBe("paused");
        break;
      }
    }
    expect(made).toBe(SPEND.softCapUsd);
    expect((await currentSpend(db, clock)).state).toBe("paused");

    // The tutor keeps working until the hard stop.
    for (;;) {
      try {
        await call("tutor");
        made++;
      } catch (e) {
        expect((e as SpendLimitReached).state).toBe("stopped");
        break;
      }
    }
    expect(made).toBe(SPEND.hardStopUsd);
    // No request reached the API once a cap was hit.
    expect(seen.length).toBe(made);

    // Lifting the stop lets the tutor answer again, this month only.
    await liftHardStop(db, learnerId, clock);
    await expect(call("tutor")).resolves.toMatchObject({ text: "A long answer." });
    await expect(call("variants")).rejects.toBeInstanceOf(SpendLimitReached);

    // A new month starts from nothing.
    clock = new Date("2026-12-01T00:00:01Z");
    expect(await currentSpend(db, clock)).toEqual({ spentUsd: 0, lifted: false, state: "ok" });
    await expect(call("variants")).resolves.toBeDefined();
  });

  it("break the month's spending down by job", async () => {
    const t = { ...zero, input: 1000, output: 100 };
    for (const [purpose, usd] of [
      ["tutor", 0.5],
      ["grading", 2],
      ["tutor", 0.25],
    ] as const) {
      await recordUsage(
        db,
        {
          learnerId,
          purpose,
          model: ROUTES[purpose].model,
          tokens: t,
          costUsd: usd,
          batch: false,
          requestId: null,
        },
        clock,
      );
    }
    expect(await spendByPurpose(db, clock)).toEqual([
      { purpose: "grading", usd: 2, calls: 1 },
      { purpose: "tutor", usd: 0.75, calls: 2 },
    ]);
  });
});

describe("secrets", () => {
  const files = (dir: string): string[] =>
    readdirSync(dir).flatMap((name) => {
      const full = join(dir, name);
      return statSync(full).isDirectory() ? files(full) : /\.(ts|tsx)$/.test(name) ? [full] : [];
    });

  it("keep the API client on the server", () => {
    expect(readFileSync("lib/ai/client.ts", "utf8")).toMatch(/^import "server-only";/m);
  });

  it("never reach the browser from a client component", () => {
    const client = [...files("app"), ...files("components"), ...files("lib")].filter((f) =>
      /^\s*["']use client["']/m.test(readFileSync(f, "utf8")),
    );
    expect(client.length).toBeGreaterThan(0);
    for (const f of client) {
      const src = readFileSync(f, "utf8");
      expect(src, f).not.toMatch(/ANTHROPIC|@anthropic-ai\/sdk|@\/lib\/ai\//);
    }
  });
});
