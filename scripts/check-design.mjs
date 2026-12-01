#!/usr/bin/env node
/**
 * Design check. Enforces the UI/UX specification's hard rules in source code:
 *
 * 1. Raw colours (hex, rgb, hsl) live only in styles/tokens.css and the
 *    TypeScript mirror lib/design/palette.ts.
 * 2. Corners: only rounded-none, rounded-control and rounded-app. A fully
 *    round shape (status dots, the tutor launcher) needs a
 *    "design-allow: round" comment on the same or previous line.
 * 3. No shadows except shadow-menu on dropdown panels.
 * 4. Headings never use bold weights.
 * 5. Nothing from the reference brand: its name in copy, its fonts or its
 *    accent colours.
 *
 * Run: node scripts/check-design.mjs  (exits 1 on any violation)
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const SCAN_DIRS = ["app", "components", "lib", "styles", "content"];
const EXTENSIONS = /\.(tsx?|jsx?|mjs|css|mdx?|ya?ml)$/;
const COLOUR_FILES = new Set(["styles/tokens.css", "lib/design/palette.ts"]);

// Reference-brand guard rails. Stored as fragments so this file does not
// trip its own check.
const BRAND_FONTS = [["Neue", "Montreal"].join(" "), ["Roo", "bert"].join("")];
const BRAND_DOMAIN = ["render", "com"].join(".");
const BRAND_ACCENTS = [
  "F4F0FF",
  "E7DBFF",
  "D1B8FF",
  "C29EFF",
  "9B52FB",
  "8A05FF",
  "48008C",
  "2A0052",
  "B3B1FA",
  "968DFA",
  "6C35F5",
].map((h) => h.toLowerCase());

const HEX = /(?<![\w&])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b/;
const SIDES = "(?:-(?:t|r|b|l|tl|tr|br|bl|s|e|ss|se|es|ee))?";
const ROUNDED = /(?<![\w-])rounded(?:-[\w[\]().%/]+)*/g;
const ALLOWED_RADIUS = new RegExp(`^rounded${SIDES}-(?:none|control|app)$`);
const ROUND = new RegExp(`^rounded${SIDES}-full$`);
const SHADOW = /(?<![\w-])shadow-([\w[\]().%/-]+)/g;

export function checkSource(path, text) {
  const problems = [];
  const lines = text.split("\n");
  const isCss = path.endsWith(".css");
  lines.forEach((line, i) => {
    const at = `${path}:${i + 1}`;
    const prev = i > 0 ? lines[i - 1] : "";

    if (!COLOUR_FILES.has(path)) {
      const hex = line.match(HEX);
      if (hex && !/href=["'`]#/.test(line)) {
        problems.push(`${at}  raw colour ${hex[0]}: use a token from styles/tokens.css`);
      }
      if (/\b(rgba?|hsla?|oklch|oklab)\(\s*\d/.test(line)) {
        problems.push(`${at}  raw colour function: use a token from styles/tokens.css`);
      }
    }

    if (!isCss) {
      const isClassy = /className|class=|cn\(|["'`]/.test(line);
      for (const m of line.matchAll(ROUNDED)) {
        const cls = m[0];
        if (!isClassy || ALLOWED_RADIUS.test(cls)) continue;
        if (ROUND.test(cls) && /design-allow: round/.test(line + prev)) continue;
        problems.push(`${at}  corner class ${cls}: only rounded-control (2px) or square`);
      }
      for (const m of line.matchAll(SHADOW)) {
        if (!isClassy || m[1] === "menu" || m[1] === "none") continue;
        problems.push(`${at}  shadow-${m[1]}: no shadows except shadow-menu`);
      }
      if (/<h[1-6][^>]*\bfont-(bold|extrabold|black|semibold)\b/.test(line)) {
        problems.push(`${at}  bold heading: headings use weight 500 only`);
      }
    } else if (!COLOUR_FILES.has(path) && /border-radius:(?!\s*(?:0|var\())/.test(line)) {
      problems.push(`${at}  border-radius: use the radius tokens`);
    }

    for (const font of BRAND_FONTS) {
      if (line.includes(font)) problems.push(`${at}  reference-brand font "${font}"`);
    }
    if (line.toLowerCase().includes(BRAND_DOMAIN)) {
      problems.push(`${at}  reference-brand domain`);
    }
    for (const hex of BRAND_ACCENTS) {
      if (line.toLowerCase().includes(`#${hex}`)) {
        problems.push(`${at}  reference-brand accent #${hex}: use Axiom's accent`);
      }
    }
  });
  return problems;
}

function walk(dir, out = []) {
  let entries;
  try {
    entries = readdirSync(dir);
  } catch {
    return out;
  }
  for (const name of entries) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (EXTENSIONS.test(name)) out.push(full);
  }
  return out;
}

export function run() {
  const files = SCAN_DIRS.flatMap((d) => walk(join(ROOT, d)));
  const problems = files.flatMap((file) => {
    const path = relative(ROOT, file).split(sep).join("/");
    return checkSource(path, readFileSync(file, "utf8"));
  });
  if (problems.length > 0) {
    console.error(`Design check failed with ${problems.length} problem(s):\n`);
    for (const p of problems) console.error(`  ${p}`);
    process.exit(1);
  }
  console.log(`Design check passed (${files.length} files).`);
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  run();
}
