#!/usr/bin/env node
/**
 * Applies pending database migrations. Runs before every Vercel build, so a
 * preview applies them to its own Neon branch and production to the main one.
 * Uses the direct (unpooled) connection, as DDL should not go through the pooler.
 *
 * With no database configured it skips, so the app still builds in CI.
 */
import { Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import { migrate } from "drizzle-orm/neon-serverless/migrator";

const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;

if (!url) {
  console.log("Migrations skipped: no database is configured for this build.");
  process.exit(0);
}

const pool = new Pool({ connectionString: url });
try {
  const started = Date.now();
  await migrate(drizzle({ client: pool }), {
    migrationsFolder: new URL("../lib/db/migrations", import.meta.url).pathname,
  });
  console.log(`Migrations applied in ${Date.now() - started} ms.`);
} catch (error) {
  console.error("Migrations failed:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await pool.end();
}
