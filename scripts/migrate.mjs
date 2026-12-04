#!/usr/bin/env node
/**
 * Applies pending database migrations. Runs before every build, on Vercel,
 * in CI and locally. Uses the direct (unpooled) connection, as DDL should
 * not go through the pooler.
 *
 * As in Bedrock: production builds record the production database's
 * fingerprint, then migrate it. A preview migrates only its own database
 * branch, never production (lib/db/guard.mjs), and a long-lived branch
 * catches up with main first (lib/db/catch-up.mjs). Local and CI builds
 * migrate the local database. With no database configured it skips, so the
 * app still builds.
 *
 * The script never prints a connection string, host or error detail that
 * could hold one.
 */
import { fileURLToPath } from "node:url";
import { readMigrationFiles } from "drizzle-orm/migrator";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import pg from "pg";
import { catchUp } from "../lib/db/catch-up.mjs";
import { decideMigration, hostFingerprint, MARKER_KEY, MARKER_TABLE } from "../lib/db/guard.mjs";

const databaseUrl = process.env.DATABASE_URL?.trim() || undefined;
const directUrl = process.env.DATABASE_URL_UNPOOLED?.trim() || databaseUrl;
const vercelEnv = process.env.VERCEL_ENV?.trim() || undefined;
const migrationsFolder = fileURLToPath(new URL("../lib/db/migrations", import.meta.url));

function log(message) {
  console.log(`[migrate] ${message}`);
}

/** Reads the recorded production fingerprint, or null if there is none. */
async function readProductionFingerprint(client) {
  try {
    const { rows } = await client.query(`select value from ${MARKER_TABLE} where key = $1`, [
      MARKER_KEY,
    ]);
    return rows[0]?.value ?? null;
  } catch {
    // The table does not exist yet, or the database is unreachable.
    return null;
  }
}

async function recordProductionFingerprint(client, fingerprint) {
  await client.query(`
    create table if not exists ${MARKER_TABLE} (
      key text primary key,
      value text not null,
      updated_at timestamptz not null default now()
    )
  `);
  await client.query(
    `insert into ${MARKER_TABLE} (key, value) values ($1, $2)
     on conflict (key) do update set value = excluded.value, updated_at = now()`,
    [MARKER_KEY, fingerprint],
  );
}

async function main() {
  if (!databaseUrl || !directUrl) {
    log(decideMigration({ vercelEnv, hasDatabase: false }).reason);
    return;
  }

  const client = new pg.Client({ connectionString: directUrl, connectionTimeoutMillis: 15_000 });
  try {
    const started = Date.now();
    await client.connect();
    const ownFingerprint = hostFingerprint(databaseUrl);
    const productionFingerprint =
      vercelEnv && vercelEnv !== "production" ? await readProductionFingerprint(client) : null;
    const decision = decideMigration({
      vercelEnv,
      hasDatabase: true,
      ownFingerprint,
      productionFingerprint,
    });
    log(decision.reason);

    if (decision.recordProduction) {
      await recordProductionFingerprint(client, ownFingerprint);
      log("Recorded the production database fingerprint.");
    }
    if (decision.migrate) {
      if (vercelEnv !== "production") {
        const plan = await catchUp(client, readMigrationFiles({ migrationsFolder }));
        if (plan.redate.length > 0 || plan.apply.length > 0) {
          log(
            `Caught up with main: re-dated ${plan.redate.length} and applied ${plan.apply.length} migration${plan.apply.length === 1 ? "" : "s"} recorded out of order.`,
          );
        }
      }
      await migrate(drizzle({ client }), { migrationsFolder });
      const { rows } = await client.query(
        "select count(*)::int as count from drizzle.__drizzle_migrations",
      );
      const count = rows[0]?.count ?? 0;
      log(
        `Database is up to date (${count} migration${count === 1 ? "" : "s"} applied) in ${Date.now() - started} ms.`,
      );
    }
  } finally {
    await client.end().catch(() => {});
  }
}

main().catch((error) => {
  // Only the error class and code: a message can hold a connection string.
  const code = error && typeof error === "object" && "code" in error ? error.code : "";
  log(`Failed (${error?.name ?? "Error"}${code ? ` ${code}` : ""}).`);
  process.exit(1);
});
