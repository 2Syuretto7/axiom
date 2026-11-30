import { sql } from "drizzle-orm";
import { connection } from "next/server";
import { db, hasDatabase } from "@/lib/db/client";

/**
 * Liveness check. Runs at request time, so a 200 here proves the deployment's
 * server functions are up, not just its static files. Also reports whether
 * the database answers, without revealing anything about it.
 */
export async function GET() {
  await connection();

  let database: "ok" | "unconfigured" | "error" = "unconfigured";
  if (hasDatabase()) {
    try {
      await db().execute(sql`select 1`);
      database = "ok";
    } catch {
      database = "error";
    }
  }

  return Response.json(
    {
      status: database === "error" ? "degraded" : "ok",
      database,
      commit: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? "local",
      environment: process.env.VERCEL_ENV ?? "development",
    },
    { status: database === "error" ? 503 : 200, headers: { "cache-control": "no-store" } },
  );
}
