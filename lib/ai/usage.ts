/**
 * The spend record: every AI call's tokens and cost, kept in ai_usage, and
 * the month's total read back for Settings. Axiom has no spending cap, by
 * Arnav's choice, as in Bedrock: nothing here ever stops a call.
 */
import { desc, gte, sql, sum } from "drizzle-orm";
import { aiUsage } from "@/lib/db/schema";
import type { AppDb } from "@/lib/db/types";
import type { Purpose } from "./models";
import type { TokenCounts } from "./pricing";

/** The first moment of the month a moment falls in, in UTC, as Anthropic bills. */
export const startOfMonth = (now: Date) =>
  new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));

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
