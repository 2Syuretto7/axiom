#!/usr/bin/env node
/**
 * Secret check. Fails if a secret could reach the repository or the browser.
 *
 *   node scripts/check-secrets.mjs           scan tracked files
 *   node scripts/check-secrets.mjs --bundle  also scan the built client assets
 *
 * Patterns catch the shapes of keys we use. In addition, when the real
 * secrets are present in the environment (as they are during a Vercel
 * build), their literal values must not appear in any client asset.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;

export const PATTERNS = [
  ["Anthropic API key", /sk-ant-[A-Za-z0-9_-]{20,}/],
  // Local and CI test databases on localhost are not secrets.
  [
    "database URL with a password",
    /postgres(?:ql)?:\/\/[^\s:/'"`]+:[^\s@/'"`]+@(?!localhost[:/]|127\.0\.0\.1[:/])/,
  ],
  ["private key", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
];

const SECRET_ENV = [
  "ANTHROPIC_API_KEY",
  "DATABASE_URL",
  "DATABASE_URL_UNPOOLED",
  "SETUP_TOKEN",
  "CRON_SECRET",
  "SESSION_SECRET",
  "VERCEL_AUTOMATION_BYPASS_SECRET",
];

export function findSecrets(text, extraValues = []) {
  const hits = [];
  for (const [name, re] of PATTERNS) if (re.test(text)) hits.push(name);
  for (const [name, value] of extraValues) if (text.includes(value)) hits.push(`value of ${name}`);
  return hits;
}

function trackedFiles() {
  const out = execFileSync("git", ["ls-files", "-z"], { cwd: ROOT, encoding: "utf8" });
  return out
    .split("\0")
    .filter(Boolean)
    .map((f) => join(ROOT, f));
}

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

function main() {
  const bundle = process.argv.includes("--bundle");
  const problems = [];
  const self = join(ROOT, "scripts/check-secrets.mjs");

  for (const file of trackedFiles()) {
    if (file === self || file.endsWith("package-lock.json") || !existsSync(file)) continue;
    const hits = findSecrets(readFileSync(file, "utf8"));
    for (const h of hits) problems.push(`${file.slice(ROOT.length)}: ${h}`);
  }

  if (bundle) {
    const staticDir = join(ROOT, ".next/static");
    if (!existsSync(staticDir)) {
      console.error("No build output at .next/static: run the build first.");
      process.exit(1);
    }
    const values = SECRET_ENV.map((k) => [k, process.env[k]]).filter(
      ([, v]) => typeof v === "string" && v.length >= 8,
    );
    for (const file of walk(staticDir)) {
      if (!/\.(js|css|html|json|txt|map)$/.test(file)) continue;
      const hits = findSecrets(readFileSync(file, "utf8"), values);
      for (const h of hits) problems.push(`${file.slice(ROOT.length)}: ${h}`);
    }
  }

  if (problems.length > 0) {
    console.error(`Secret check failed:\n${problems.map((p) => `  ${p}`).join("\n")}`);
    process.exit(1);
  }
  console.log(
    `Secret check passed${bundle ? " (repository and client bundle)" : " (repository)"}.`,
  );
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  main();
}
