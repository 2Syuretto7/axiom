/**
 * The secret check (scripts/check-secrets.mjs), as Bedrock's: it knows every
 * secret lib/health.ts requires, finds the shapes of Axiom's keys, and names
 * a leaked secret without ever printing its value.
 */
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  clientAssets,
  findSecrets,
  requiredSecretNames,
  secretNames,
  secretValues,
  withoutMadeUp,
} from "../../scripts/check-secrets.mjs";
import { REQUIRED_CONFIG } from "@/lib/health";

describe("the secret check", () => {
  it("looks for every secret lib/health.ts requires, and the others that must stay on the server", () => {
    expect(requiredSecretNames()).toEqual(Object.values(REQUIRED_CONFIG).flat());
    expect(secretNames()).toEqual(
      expect.arrayContaining([
        ...Object.values(REQUIRED_CONFIG).flat(),
        "DATABASE_URL_UNPOOLED",
        "VERCEL_AUTOMATION_BYPASS_SECRET",
        "POSTGRES_URL",
        "PGPASSWORD",
      ]),
    );
  });

  it("reads the names from the source, and fails loudly when it cannot", () => {
    const source = `export const REQUIRED_CONFIG = {\n  a: ["ONE", "TWO"],\n} as const`;
    expect(requiredSecretNames(source)).toEqual(["ONE", "TWO"]);
    expect(() => requiredSecretNames("export const OTHER = {}")).toThrow(/REQUIRED_CONFIG/);
  });

  it("finds the shapes of the keys Axiom uses", () => {
    const fake = ["sk", "ant", "api03", "x".repeat(30)].join("-");
    expect(findSecrets(`const k = "${fake}"`)).toEqual(["Anthropic API key"]);
    // Made up here: the scan of the repository would find it otherwise, as it should.
    const url = ["postgresql://user", "pa55word@host/db"].join(":");
    expect(findSecrets(url)).toEqual(["database URL with a password"]);
    expect(findSecrets(`-----BEGIN RSA ${"PRIVATE"} KEY-----`)).toEqual(["private key"]);
  });

  it("lets a local or CI database through, and ordinary code", () => {
    const local = ["postgres://postgres", "postgres@localhost:5432/axiom"].join(":");
    expect(findSecrets(local)).toEqual([]);
    expect(findSecrets(["postgres://postgres", "postgres@127.0.0.1:5432/x"].join(":"))).toEqual([]);
    expect(findSecrets("process.env.ANTHROPIC_API_KEY, as-is and ask-ant.")).toEqual([]);
  });

  it("leaves out a line that says its value is made up, and only that line", () => {
    const url = ["postgres://u", "p@example.com/db"].join(":");
    const marked = `const fake = "${url}"; // secret-check: made up`;
    const plain = `const real = "${url}";`;
    expect(findSecrets(withoutMadeUp([marked, plain].join("\n")))).toEqual([
      "database URL with a password",
    ]);
    expect(findSecrets(withoutMadeUp(marked))).toEqual([]);
  });

  it("names a secret found by its value, never the value", () => {
    const values = secretValues({ CRON_SECRET: "a-long-cron-secret", AUTH_SECRET: "short" }, [
      "CRON_SECRET",
      "AUTH_SECRET",
    ]);
    // Too short a value is not looked for: it could match by chance.
    expect(values.map(([name]) => name)).toEqual(["CRON_SECRET"]);
    const hits = findSecrets("window.x = 'a-long-cron-secret'", values);
    expect(hits).toEqual(["the value of CRON_SECRET"]);
    expect(hits.join(" ")).not.toContain("a-long-cron-secret");
  });

  it("scans what the build sends to the browser: the bundle, prerendered pages and public scripts", () => {
    const root = mkdtempSync(join(tmpdir(), "secrets-"));
    for (const [dir, file] of [
      [".next/static/chunks", "page.js"],
      [".next/server/app", "index.html"],
      [".next/server/app", "index.rsc"],
      [".next/server/app", "route.js"],
      ["public", "sw.js"],
      ["public", "icon-192.png"],
    ]) {
      mkdirSync(join(root, dir), { recursive: true });
      writeFileSync(join(root, dir, file), "");
    }
    const found = clientAssets(root).map((f: string) => f.slice(root.length + 1));
    expect(found.sort()).toEqual([
      ".next/server/app/index.html",
      ".next/server/app/index.rsc",
      ".next/static/chunks/page.js",
      "public/sw.js",
    ]);
  });
});
