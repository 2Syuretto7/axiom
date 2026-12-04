/**
 * The migration guard (lib/db/guard.mjs), as Bedrock's: a preview never
 * changes the production database.
 */
import { describe, expect, it } from "vitest";
import { decideMigration, hostFingerprint, MARKER_KEY, MARKER_TABLE } from "../../lib/db/guard.mjs";

const PRODUCTION =
  "postgres://u:p@ep-quiet-lake-a1b2c3-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require"; // secret-check: made up
const PRODUCTION_DIRECT =
  "postgres://u:p@ep-quiet-lake-a1b2c3.ap-southeast-1.aws.neon.tech/neondb?sslmode=require"; // secret-check: made up
const BRANCH =
  "postgres://u:p@ep-bold-river-d4e5f6-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require"; // secret-check: made up

describe("hostFingerprint", () => {
  it("gives the pooled and direct hosts of one endpoint the same fingerprint", () => {
    expect(hostFingerprint(PRODUCTION)).toBe(hostFingerprint(PRODUCTION_DIRECT));
  });

  it("tells a preview branch apart from production", () => {
    expect(hostFingerprint(BRANCH)).not.toBe(hostFingerprint(PRODUCTION));
  });

  it("ignores credentials, database name and letter case", () => {
    const other =
      "postgres://someone:else@EP-QUIET-LAKE-A1B2C3-POOLER.ap-southeast-1.aws.neon.tech/other"; // secret-check: made up
    expect(hostFingerprint(other)).toBe(hostFingerprint(PRODUCTION));
  });

  it("never contains the host itself", () => {
    expect(hostFingerprint(PRODUCTION)).toMatch(/^[0-9a-f]{64}$/);
  });
});

describe("decideMigration", () => {
  const production = hostFingerprint(PRODUCTION);
  const branch = hostFingerprint(BRANCH);

  it("does nothing without a database", () => {
    for (const vercelEnv of [undefined, "preview", "production"]) {
      const decision = decideMigration({ vercelEnv, hasDatabase: false });
      expect(decision.migrate).toBe(false);
      expect(decision.recordProduction).toBe(false);
    }
  });

  it("migrates production and records its fingerprint", () => {
    const decision = decideMigration({
      vercelEnv: "production",
      hasDatabase: true,
      ownFingerprint: production,
    });
    expect(decision).toMatchObject({ migrate: true, recordProduction: true });
  });

  it("migrates the local database in CI and development", () => {
    for (const vercelEnv of [undefined, ""]) {
      const decision = decideMigration({ vercelEnv, hasDatabase: true });
      expect(decision).toMatchObject({ migrate: true, recordProduction: false });
    }
  });

  it("never touches production from a preview that shares its database", () => {
    const decision = decideMigration({
      vercelEnv: "preview",
      hasDatabase: true,
      ownFingerprint: production,
      productionFingerprint: production,
    });
    expect(decision).toMatchObject({ migrate: false, recordProduction: false });
  });

  it("changes nothing when a preview cannot find the production fingerprint", () => {
    const decision = decideMigration({
      vercelEnv: "preview",
      hasDatabase: true,
      ownFingerprint: branch,
      productionFingerprint: null,
    });
    expect(decision).toMatchObject({ migrate: false, recordProduction: false });
  });

  it("migrates a preview's own database branch", () => {
    const decision = decideMigration({
      vercelEnv: "preview",
      hasDatabase: true,
      ownFingerprint: branch,
      productionFingerprint: production,
    });
    expect(decision).toMatchObject({ migrate: true, recordProduction: false });
  });

  it("treats any other Vercel environment like a preview", () => {
    const decision = decideMigration({
      vercelEnv: "development",
      hasDatabase: true,
      ownFingerprint: production,
      productionFingerprint: production,
    });
    expect(decision.migrate).toBe(false);
  });

  it("never puts a host or URL in the reason", () => {
    const decisions = [
      decideMigration({ vercelEnv: "production", hasDatabase: true, ownFingerprint: production }),
      decideMigration({
        vercelEnv: "preview",
        hasDatabase: true,
        ownFingerprint: branch,
        productionFingerprint: production,
      }),
      decideMigration({
        vercelEnv: "preview",
        hasDatabase: true,
        ownFingerprint: production,
        productionFingerprint: production,
      }),
    ];
    for (const { reason } of decisions) {
      expect(reason).not.toMatch(/neon\.tech|postgres:|ep-/);
    }
  });
});

describe("the marker", () => {
  it("is Axiom's own table, so it never meets Bedrock's", () => {
    expect(MARKER_TABLE).toBe("axiom_meta");
    expect(MARKER_KEY).toBe("production_database");
  });
});
