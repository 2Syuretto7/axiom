import "server-only";
import { attachDatabasePool } from "@vercel/functions";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

export type Database = NodePgDatabase<typeof schema>;

let cached: Database | null = null;

/** True when a database connection string is configured. */
export function hasDatabase(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

/**
 * The shared database client: a small node-postgres pool over Neon's pooled
 * connection. On Vercel, attachDatabasePool closes idle connections before
 * an instance is suspended, so connections are never leaked.
 */
export function db(): Database {
  if (cached) return cached;
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  const pool = new Pool({ connectionString: url, max: 5, idleTimeoutMillis: 5_000 });
  attachDatabasePool(pool);
  cached = drizzle({ client: pool, schema });
  return cached;
}
