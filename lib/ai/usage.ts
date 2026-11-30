/**
 * The spend meter: every AI call's tokens and cost, kept in ai_usage, and the
 * month's total read back for the caps and for Settings.
 */
import { desc, eq, gte, sql, sum } from "drizzle-orm";
import { aiUsage, learner } from "@/lib/db/schema";
import type { AppDb } from "@/lib/db/types";
import { monthOf, spendState, startOfMonth, type SpendState } from "./budget";
import type { Purpose } from "./models";
import type { TokenCounts } from "./pricing";

export async function recordUsage(
  db: AppDb,
  row: {
    learnerId: string | null;
    purpose: Purpose;
    model: string;
    tokens: TokenCounts;
    costUsd: number;
    batch: boolean;
    requestId: string | null;
  },
  now = new Date(),
) {
  await db.insert(aiUsage).values({
    learnerId: row.learnerId,
    purpose: row.purpose,
    model: row.model,
    inputTokens: row.tokens.input,
    outputTokens: row.tokens.output,
    cacheReadTokens: row.tokens.cacheRead,
    cacheWriteTokens: row.tokens.cacheWrite5m + row.tokens.cacheWrite1h,
    batch: row.batch,
    costUsd: row.costUsd.toFixed(6),
    requestId: row.requestId,
    createdAt: now,
  });
}

export async function spentThisMonth(db: AppDb, now = new Date()): Promise<number> {
  const [row] = await db
    .select({ usd: sum(aiUsage.costUsd) })
    .from(aiUsage)
    .where(gte(aiUsage.createdAt, startOfMonth(now)));
  return Number(row?.usd ?? 0);
}

export async function spendByPurpose(db: AppDb, now = new Date()) {
  const rows = await db
    .select({
      purpose: aiUsage.purpose,
      usd: sum(aiUsage.costUsd),
      calls: sql<number>`count(*)::int`,
    })
    .from(aiUsage)
    .where(gte(aiUsage.createdAt, startOfMonth(now)))
    .groupBy(aiUsage.purpose)
    .orderBy(desc(sum(aiUsage.costUsd)));
  return rows.map((r) => ({ purpose: r.purpose, usd: Number(r.usd ?? 0), calls: Number(r.calls) }));
}

/** Whether the learner lifted the hard stop for this month. Axiom has one learner. */
export async function hardStopLifted(db: AppDb, now = new Date()): Promise<boolean> {
  const [row] = await db.select({ settings: learner.settings }).from(learner).limit(1);
  return row?.settings.spendStopLiftedFor === monthOf(now);
}

export async function liftHardStop(db: AppDb, learnerId: string, now = new Date()) {
  await db
    .update(learner)
    .set({
      settings: sql`${learner.settings} || ${JSON.stringify({ spendStopLiftedFor: monthOf(now) })}::jsonb`,
    })
    .where(eq(learner.id, learnerId));
}

export async function currentSpend(
  db: AppDb,
  now = new Date(),
): Promise<{ spentUsd: number; lifted: boolean; state: SpendState }> {
  const [spentUsd, lifted] = await Promise.all([spentThisMonth(db, now), hardStopLifted(db, now)]);
  return { spentUsd, lifted, state: spendState(spentUsd, lifted) };
}
