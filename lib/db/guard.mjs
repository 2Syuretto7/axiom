/**
 * Decides whether a build may change the database it is connected to.
 *
 * A preview must never change the production database. When Neon gives a
 * preview its own database branch, that branch has its own host, so the
 * preview may migrate it. When it does not, the preview is connected to
 * production itself and must leave it alone.
 *
 * Production builds record a fingerprint of their database host in the
 * axiom_meta table. A branch copies that row, so a preview compares the
 * recorded fingerprint with its own host: equal means production, different
 * means its own branch. A preview that finds no fingerprint cannot prove it
 * is not production, so it changes nothing either.
 *
 * Plain JavaScript so that the build script can run it with Node directly.
 * Ported from Bedrock's db/guard.mjs.
 */
import { createHash } from "node:crypto";

export const MARKER_TABLE = "axiom_meta";
export const MARKER_KEY = "production_database";

/**
 * A SHA-256 fingerprint of the database host. Neon's pooled and direct
 * hosts for one endpoint differ only by "-pooler", so both give the same
 * fingerprint.
 *
 * @param {string} databaseUrl
 * @returns {string}
 */
export function hostFingerprint(databaseUrl) {
  const host = new URL(databaseUrl).hostname.toLowerCase();
  const [endpoint, ...rest] = host.split(".");
  const direct = [endpoint.replace(/-pooler$/, ""), ...rest].join(".");
  return createHash("sha256").update(direct).digest("hex");
}

/**
 * @typedef {object} MigrationDecision
 * @property {boolean} migrate Whether to apply migrations.
 * @property {boolean} recordProduction Whether to record this database as production.
 * @property {string} reason One line for the build log. Never holds a host or URL.
 */

/**
 * @param {object} input
 * @param {string | undefined} input.vercelEnv VERCEL_ENV, unset outside Vercel.
 * @param {boolean} input.hasDatabase Whether DATABASE_URL is set.
 * @param {string | null} [input.ownFingerprint] Fingerprint of this build's database.
 * @param {string | null} [input.productionFingerprint] Fingerprint recorded by production, if any.
 * @returns {MigrationDecision}
 */
export function decideMigration({
  vercelEnv,
  hasDatabase,
  ownFingerprint = null,
  productionFingerprint = null,
}) {
  if (!hasDatabase) {
    return {
      migrate: false,
      recordProduction: false,
      reason: "DATABASE_URL is not set, so there is nothing to migrate.",
    };
  }
  if (vercelEnv === "production") {
    return {
      migrate: true,
      recordProduction: true,
      reason: "Production build: migrating the production database.",
    };
  }
  if (vercelEnv === undefined || vercelEnv === "") {
    return {
      migrate: true,
      recordProduction: false,
      reason: "Local or CI build: migrating the local database.",
    };
  }
  if (!productionFingerprint) {
    return {
      migrate: false,
      recordProduction: false,
      reason:
        "Preview build: no production fingerprint found, so this database may be production. Not migrating.",
    };
  }
  if (ownFingerprint === productionFingerprint) {
    return {
      migrate: false,
      recordProduction: false,
      reason:
        "Preview build: this preview shares the production database. Not migrating. Turn on a database branch per preview to test migrations here.",
    };
  }
  return {
    migrate: true,
    recordProduction: false,
    reason: "Preview build: migrating this preview's own database branch.",
  };
}
