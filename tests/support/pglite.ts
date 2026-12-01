import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as schema from "@/lib/db/schema";
import type { AppDb } from "@/lib/db/types";

/** A fresh, fully migrated in-memory Postgres for one test file. */
export async function freshDatabase(): Promise<{ db: AppDb; close: () => Promise<void> }> {
  const client = new PGlite();
  const db = drizzle({ client, schema });
  await migrate(db, { migrationsFolder: "lib/db/migrations" });
  return { db: db as unknown as AppDb, close: () => client.close() };
}
