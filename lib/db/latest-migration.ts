import journal from "./migrations/meta/_journal.json";

/**
 * When the newest migration shipped with this build was generated. Drizzle
 * records the same number as created_at when it applies that migration, so
 * the health report can tell whether the database has caught up.
 */
export const LATEST_MIGRATION_AT: number = journal.entries.at(-1)?.when ?? 0;
