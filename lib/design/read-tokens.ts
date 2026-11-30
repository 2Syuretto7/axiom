/**
 * Reads styles/tokens.css and resolves each theme's custom properties to
 * concrete values, following var() references. Test and tooling use only.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

export type TokenMap = Record<string, string>;

function block(css: string, selector: string): string {
  const re = new RegExp(`${selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*\\{([^}]*)\\}`);
  const m = css.match(re);
  if (!m) throw new Error(`No ${selector} block in tokens.css`);
  return m[1].replace(/\/\*[\s\S]*?\*\//g, "");
}

function declarations(body: string): TokenMap {
  const out: TokenMap = {};
  for (const m of body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) out[m[1]] = m[2].trim();
  return out;
}

function resolve(map: TokenMap): TokenMap {
  const out: TokenMap = {};
  const get = (name: string, depth = 0): string => {
    if (depth > 20) throw new Error(`Cycle resolving ${name}`);
    const raw = map[name];
    if (raw === undefined) throw new Error(`Unknown token ${name}`);
    return raw.replace(/var\((--[\w-]+)\)/g, (_, ref: string) => get(ref, depth + 1));
  };
  for (const name of Object.keys(map)) out[name] = get(name);
  return out;
}

export function readThemes(root = process.cwd()): { light: TokenMap; dark: TokenMap } {
  const css = readFileSync(join(root, "styles/tokens.css"), "utf8");
  const base = declarations(block(css, ":root"));
  const dark = declarations(block(css, ":root.dark"));
  return { light: resolve(base), dark: resolve({ ...base, ...dark }) };
}
