import { sql } from "drizzle-orm";
import { connection } from "next/server";
import { aiClient } from "@/lib/ai/client";
import { MODELS } from "@/lib/ai/models";
import { hashingWorks } from "@/lib/auth/passphrase";
import { db } from "@/lib/db/client";
import { LATEST_MIGRATION_AT } from "@/lib/db/latest-migration";
import { buildHealthReport } from "@/lib/health";

/** Every migration this build ships has been applied to the database it talks to. */
async function schemaIsCurrent() {
  const result = await db().execute<{ latest: string | null }>(
    sql`select max(created_at)::text as latest from drizzle.__drizzle_migrations`,
  );
  if (Number(result.rows[0]?.latest ?? 0) < LATEST_MIGRATION_AT) {
    throw new Error("schema behind");
  }
}

/** Until when the last successful AI probe stands, so a burst of health checks asks once. */
let aiCheckedUntil = 0;

/** The key works and every model Axiom uses answers to it. Looking a model up costs nothing. */
async function aiAnswers() {
  if (Date.now() < aiCheckedUntil) return;
  const client = aiClient();
  await Promise.all(
    Object.values(MODELS).map((model) => client.models.retrieve(model, {}, { maxRetries: 0 })),
  );
  aiCheckedUntil = Date.now() + 60_000;
}

/**
 * Health, as Bedrock reports it: true or false for the database, every
 * migration applied, passphrase hashing, the AI key accepted for every model
 * in use, and every required setting present, with the commit and the
 * environment. It never says why something failed, so no secret or error
 * message can leak. 503 when anything is wrong.
 */
export async function GET() {
  // Health must reflect this request, never a build-time prerender.
  await connection();

  const report = await buildHealthReport({
    env: process.env,
    probeDatabase: () => db().execute(sql`select 1 as ok`),
    probeSchema: schemaIsCurrent,
    probeHashing: hashingWorks,
    probeAi: aiAnswers,
  });

  return Response.json(report, {
    status: report.ok ? 200 : 503,
    headers: { "Cache-Control": "no-store" },
  });
}
