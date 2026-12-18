import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { loadLesson, writtenLessons } from "../lib/lessons";

// Every formula in every lesson must typeset. KaTeX shows a formula it cannot parse, or a command
// it does not know, as red source text, which a reader sees as broken maths.
const root = path.join(process.cwd(), "content", "lessons");
const courses = fs.readdirSync(root).filter((c) => fs.statSync(path.join(root, c)).isDirectory());

describe("lesson maths", () => {
  for (const course of courses) {
    for (const id of writtenLessons(course)) {
      it(`${course}/${id} has no formula KaTeX cannot render`, async () => {
        const lesson = await loadLesson(course, id);
        const html = lesson!.parts.map((p) => (p.kind === "html" ? p.html : "")).join("");
        const formulas = html.match(/<span class="katex(?:-display|-error)?"[\s\S]*?<\/annotation>|<span class="katex-error"[^>]*>[^<]*/g) ?? [];
        const errors = formulas
          .filter((f) => f.includes("katex-error") || f.includes("#cc0000"))
          .map((f) => f.match(/<annotation[^>]*>([\s\S]*?)<\/annotation>/)?.[1] ?? f.replace(/<[^>]*>/g, ""));
        expect(errors).toEqual([]);
      });
    }
  }
});

describe("inline fractions", () => {
  it("sets a \\dfrac in running text as an inline fraction", async () => {
    const lesson = await loadLesson("C1.2", "L1.2.1.1");
    const html = lesson!.parts.map((p) => (p.kind === "html" ? p.html : "")).join("");
    const inline = html.match(/<annotation encoding="application\/x-tex">f\(x\) = [^<]*x - 2\}<\/annotation>/g) ?? [];
    expect(inline).toContain('<annotation encoding="application/x-tex">f(x) = \\frac{3}{x - 2}</annotation>');
  });
});
