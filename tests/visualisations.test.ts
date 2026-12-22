import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const lessons = path.join(process.cwd(), "content", "lessons");
const registry = readFileSync(path.join(process.cwd(), "components", "viz", "index.tsx"), "utf8");
const known = new Set([...registry.matchAll(/^ {2}"?([a-z0-9-]+)"?: \w+,$/gm)].map((m) => m[1]));

describe("visualisations in lessons", () => {
  it("are all registered, so that none is left out of a page", () => {
    const missing: string[] = [];
    for (const course of readdirSync(lessons))
      for (const file of readdirSync(path.join(lessons, course)).filter((f) => f.endsWith(".md")))
        for (const [, name] of readFileSync(path.join(lessons, course, file), "utf8").matchAll(/data-viz="([^"]*)"/g)) if (!known.has(name)) missing.push(`${file}: ${name}`);
    expect(missing).toEqual([]);
  });
  it("give every lesson of C2.5 at least one", () => {
    const bare = readdirSync(path.join(lessons, "C2.5")).filter((f) => f.endsWith(".md") && !readFileSync(path.join(lessons, "C2.5", f), "utf8").includes("data-viz="));
    expect(bare).toEqual([]);
  });
});
