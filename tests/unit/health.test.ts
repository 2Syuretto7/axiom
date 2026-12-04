/**
 * The health report (lib/health.ts), as Bedrock's: true or false only, never
 * a secret or an error message.
 */
import { describe, expect, it } from "vitest";
import { buildHealthReport, configPresence, probeWithin, REQUIRED_CONFIG } from "@/lib/health";

const fullEnv = Object.fromEntries(
  Object.values(REQUIRED_CONFIG)
    .flat()
    .map((name) => [name, "present"]),
);

function without(env: Record<string, string>, name: string) {
  return Object.fromEntries(Object.entries(env).filter(([key]) => key !== name));
}

describe("configPresence", () => {
  it("reports every group present when all variables are set", () => {
    const presence = configPresence(fullEnv);
    expect(Object.values(presence).every(Boolean)).toBe(true);
  });

  it("treats blank values as missing", () => {
    const presence = configPresence({ ...fullEnv, ANTHROPIC_API_KEY: "  " });
    expect(presence.anthropic).toBe(false);
    expect(presence.database).toBe(true);
  });

  it("needs every variable in a group", () => {
    expect(configPresence(without(fullEnv, "SETUP_TOKEN")).auth).toBe(false);
    expect(configPresence(without(fullEnv, "AUTH_SECRET")).auth).toBe(false);
  });
});

describe("probeWithin", () => {
  it("returns true when the probe resolves in time", async () => {
    await expect(probeWithin(async () => 1, 100)).resolves.toBe(true);
  });

  it("returns false when the probe rejects", async () => {
    await expect(
      probeWithin(async () => {
        throw new Error("connection refused");
      }, 100),
    ).resolves.toBe(false);
  });

  it("returns false when the probe is too slow", async () => {
    const slow = () => new Promise((resolve) => setTimeout(resolve, 200));
    await expect(probeWithin(slow, 20)).resolves.toBe(false);
  });
});

describe("buildHealthReport", () => {
  it("is healthy when config is present and the database answers", async () => {
    const report = await buildHealthReport({
      env: { ...fullEnv, VERCEL_ENV: "preview", VERCEL_GIT_COMMIT_SHA: "abcdef1234567890" },
      probeDatabase: async () => [{ ok: 1 }],
      probeSchema: async () => true,
      probeHashing: async () => true,
      probeAi: async () => true,
    });
    expect(report).toEqual({
      ok: true,
      database: true,
      schema: true,
      hashing: true,
      ai: true,
      config: { database: true, anthropic: true, auth: true, cron: true },
      environment: "preview",
      commit: "abcdef123456",
    });
  });

  it("skips the database probe when DATABASE_URL is missing", async () => {
    let probed = false;
    const report = await buildHealthReport({
      env: without(fullEnv, "DATABASE_URL"),
      probeDatabase: async () => {
        probed = true;
      },
      probeSchema: async () => {
        probed = true;
      },
      probeHashing: async () => true,
      probeAi: async () => true,
    });
    expect(probed).toBe(false);
    expect(report.ok).toBe(false);
    expect(report.database).toBe(false);
  });

  it("never leaks probe errors or values into the report", async () => {
    const report = await buildHealthReport({
      env: { ...fullEnv, DATABASE_URL: "postgres://user:secret@host/db" }, // secret-check: made up
      probeDatabase: async () => {
        throw new Error("password authentication failed for secret");
      },
      probeSchema: async () => true,
      probeHashing: async () => true,
      probeAi: async () => true,
    });
    const text = JSON.stringify(report);
    expect(text).not.toContain("secret");
    expect(text).not.toContain("present");
    expect(report.ok).toBe(false);
  });

  it("is unhealthy while the schema is behind this build", async () => {
    const report = await buildHealthReport({
      env: fullEnv,
      probeDatabase: async () => [{ ok: 1 }],
      probeSchema: async () => {
        throw new Error("behind");
      },
      probeHashing: async () => true,
      probeAi: async () => true,
    });
    expect(report.database).toBe(true);
    expect(report.schema).toBe(false);
    expect(report.ok).toBe(false);
  });

  it("is unhealthy when passphrase hashing does not work here", async () => {
    const report = await buildHealthReport({
      env: fullEnv,
      probeDatabase: async () => [{ ok: 1 }],
      probeSchema: async () => true,
      probeHashing: async () => {
        throw new Error("native module missing");
      },
      probeAi: async () => true,
    });
    expect(report.hashing).toBe(false);
    expect(report.ok).toBe(false);
  });

  it("is unhealthy when the AI key does not work", async () => {
    const report = await buildHealthReport({
      env: fullEnv,
      probeDatabase: async () => [{ ok: 1 }],
      probeSchema: async () => true,
      probeHashing: async () => true,
      probeAi: async () => {
        throw new Error("401 invalid x-api-key");
      },
    });
    expect(report.ai).toBe(false);
    expect(report.ok).toBe(false);
    expect(JSON.stringify(report)).not.toContain("x-api-key");
  });

  it("skips the AI probe when the key is missing", async () => {
    let probed = false;
    const report = await buildHealthReport({
      env: without(fullEnv, "ANTHROPIC_API_KEY"),
      probeDatabase: async () => [{ ok: 1 }],
      probeSchema: async () => true,
      probeHashing: async () => true,
      probeAi: async () => {
        probed = true;
      },
    });
    expect(probed).toBe(false);
    expect(report.ai).toBe(false);
    expect(report.ok).toBe(false);
  });
});

describe("Axiom's own list of settings", () => {
  it("names every setting the server reads that a deployment cannot run without", () => {
    expect(Object.values(REQUIRED_CONFIG).flat().sort()).toEqual([
      "ANTHROPIC_API_KEY",
      "AUTH_SECRET",
      "CRON_SECRET",
      "DATABASE_URL",
      "SETUP_TOKEN",
    ]);
  });

  it("is unhealthy when any one of them is missing, and says which group", async () => {
    for (const name of Object.values(REQUIRED_CONFIG).flat()) {
      const report = await buildHealthReport({
        env: without(fullEnv, name),
        probeDatabase: async () => [{ ok: 1 }],
        probeSchema: async () => true,
        probeHashing: async () => true,
        probeAi: async () => true,
      });
      expect(report.ok, name).toBe(false);
      expect(Object.values(report.config).filter((present) => !present)).toHaveLength(1);
    }
  });

  it("reports a local run without a commit", async () => {
    const report = await buildHealthReport({
      env: fullEnv,
      probeDatabase: async () => [{ ok: 1 }],
      probeSchema: async () => true,
      probeHashing: async () => true,
      probeAi: async () => true,
    });
    expect(report.environment).toBe("local");
    expect(report.commit).toBeNull();
  });
});
