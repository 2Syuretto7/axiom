import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import type * as schema from "./schema";

/**
 * Any Drizzle Postgres database with Axiom's schema: Neon in the app,
 * PGlite in tests. Data functions take one of these so they can be tested
 * without a network.
 */
export type AppDb = PgDatabase<PgQueryResultHKT, typeof schema>;
