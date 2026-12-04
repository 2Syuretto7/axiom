#!/usr/bin/env node
/**
 * Secret check: fails if a secret could reach the repository or the browser.
 *
 *   node scripts/check-secrets.mjs           scan every tracked file
 *   node scripts/check-secrets.mjs --bundle  also scan what the build sends to the browser
 *
 * Patterns catch the shapes of the keys Axiom uses. In addition, every
 * secret named in lib/health.ts REQUIRED_CONFIG, and the few others below,
 * is looked for by its value wherever it is set, as it is during a Vercel
 * build: no value may appear in any client asset. Keys live only in Vercel's
 * environment variables, so nothing here ever prints a value, only a name.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));

export const PATTERNS = [
  ["Anthropic API key", /sk-ant-[A-Za-z0-9_-]{20,}/],
  // Local and CI test databases on localhost are not secrets.
  [
    "database URL with a password",
    /postgres(?:ql)?:\/\/[^\s:/'"`]+:[^\s@/'"`]+@(?!localhost[:/]|127\.0\.0\.1[:/])/,
  ],
  ["private key", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
];

/** Secrets that are not in REQUIRED_CONFIG but must never reach the browser either. */
export const OTHER_SECRETS = [
  "DATABASE_URL_UNPOOLED",
  "VERCEL_AUTOMATION_BYPASS_SECRET",
  // The Neon integration sets these beside DATABASE_URL in every Vercel build.
  "POSTGRES_URL",
  "POSTGRES_URL_NON_POOLING",
  "POSTGRES_URL_NO_SSL",
  "POSTGRES_PRISMA_URL",
  "POSTGRES_PASSWORD",
  "PGPASSWORD",
];

/**
 * Every environment variable named in lib/health.ts REQUIRED_CONFIG, read
 * from the source, so the list is never kept twice.
 */
export function requiredSecretNames(source = readFileSync(join(ROOT, "lib/health.ts"), "utf8")) {
  const block = /export const REQUIRED_CONFIG = \{([\s\S]*?)\}\s*as const/.exec(source);
  if (!block) throw new Error("REQUIRED_CONFIG not found in lib/health.ts");
  const names = [...block[1].matchAll(/"([A-Z][A-Z0-9_]+)"/g)].map((m) => m[1]);
  if (names.length === 0) throw new Error("REQUIRED_CONFIG names no secrets");
  return names;
}

export const secretNames = (source) => [
  ...new Set([...requiredSecretNames(source), ...OTHER_SECRETS]),
];

/**
 * A line in the repository that holds a made-up value on purpose, such as a
 * test's pretend database URL, says so with this comment, and is left out.
 * Never in the browser bundle.
 */
export const MADE_UP = "secret-check: made up";

/** The repository's text with its made-up lines left out. */
export const withoutMadeUp = (text) =>
  text
    .split("\n")
    .filter((line) => !line.includes(MADE_UP))
    .join("\n");

/** What in `text` looks like a secret, or is the value of one: names only, never the values. */
export function findSecrets(text, values = []) {
  const hits = [];
  for (const [name, re] of PATTERNS) if (re.test(text)) hits.push(name);
  for (const [name, value] of values) if (text.includes(value)) hits.push(`the value of ${name}`);
  return hits;
}

/**
 * The secrets set in this environment, long enough to look for without matching by chance.
 * @param {Record<string, string | undefined>} env
 * @param {string[]} names
 */
export function secretValues(env = process.env, names = secretNames()) {
  return names
    .map((name) => [name, env[name]])
    .filter(([, v]) => typeof v === "string" && v.trim().length >= 8);
}

function trackedFiles() {
  const out = execFileSync("git", ["ls-files", "-z"], { cwd: ROOT, encoding: "utf8" });
  return out
    .split("\0")
    .filter(Boolean)
    .map((f) => join(ROOT, f));
}

function walk(dir, keep, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, keep, out);
    else if (keep(full)) out.push(full);
  }
  return out;
}

/**
 * What the build sends to the browser: the client bundle, the pages built
 * ahead of time, and any script or data served from public/.
 */
export function clientAssets(root = ROOT) {
  return [
    ...walk(join(root, ".next/static"), (f) => /\.(js|css|html|json|txt|map)$/.test(f)),
    ...walk(join(root, ".next/server/app"), (f) => /\.(html|rsc|body|meta)$/.test(f)),
    ...walk(join(root, "public"), (f) => /\.(js|mjs|map|json|webmanifest|txt|html)$/.test(f)),
  ];
}

function main() {
  const bundle = process.argv.includes("--bundle");
  const problems = [];
  const self = join(ROOT, "scripts/check-secrets.mjs");

  for (const file of trackedFiles()) {
    if (file === self || file.endsWith("package-lock.json") || !existsSync(file)) continue;
    for (const hit of findSecrets(withoutMadeUp(readFileSync(file, "utf8"))))
      problems.push(`${relative(ROOT, file)}: ${hit}`);
  }

  let scanned = 0;
  if (bundle) {
    if (!existsSync(join(ROOT, ".next/static"))) {
      console.error("No build output at .next/static: run the build first.");
      process.exit(1);
    }
    const values = secretValues();
    for (const file of clientAssets()) {
      scanned += 1;
      for (const hit of findSecrets(readFileSync(file, "utf8"), values))
        problems.push(`${relative(ROOT, file)}: ${hit}`);
    }
    console.log(
      `Looked for ${values.length} secret values (${values.map(([n]) => n).join(", ") || "none set"}) in ${scanned} client assets.`,
    );
  }

  if (problems.length > 0) {
    console.error(`Secret check failed:\n${problems.map((p) => `  ${p}`).join("\n")}`);
    process.exit(1);
  }
  console.log(
    `Secret check passed${bundle ? " (repository and client bundle)" : " (repository)"}.`,
  );
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
