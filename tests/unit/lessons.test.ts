/**
 * The real content: the graph obeys every rule, and every lesson compiles,
 * with its formulas typeset by KaTeX and its blocks rendering.
 */
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { lessonComponents } from "@/components/lesson/mdx-components";
import { loadContent, splitFrontMatter } from "@/lib/content/load";
import { compileLesson } from "@/lib/content/mdx";
import { validateContent } from "@/lib/content/validate";

const content = loadContent();

describe("content", () => {
  it("has at least one batch and one lesson", () => {
    expect(content.batches.length).toBeGreaterThan(0);
    expect(content.lessons.length).toBeGreaterThan(0);
  });

  it("obeys every graph rule", () => {
    expect(validateContent(content)).toEqual([]);
  });

  describe.each(content.lessons.map((l) => [l.id, l] as const))("lesson %s", (_id, lesson) => {
    const source = readFileSync(lesson.file, "utf8");
    const { body } = splitFrontMatter(source);

    it("compiles and renders", async () => {
      const Content = await compileLesson(body);
      const html = renderToStaticMarkup(createElement(Content, { components: lessonComponents }));
      expect(html.length).toBeGreaterThan(1000);
      expect(html).not.toContain("katex-error");
      // Formulas are present as both visible HTML and MathML for screen readers.
      if (body.includes("$")) expect(html).toContain("<math");
    });

    it("uses only the lesson blocks Axiom defines", () => {
      const known = new Set(Object.keys(lessonComponents).filter((k) => /^[A-Z]/.test(k)));
      const used = [...body.matchAll(/<([A-Z][A-Za-z]*)/g)].map((m) => m[1]);
      expect(used.filter((name) => !known.has(name))).toEqual([]);
    });

    it("has no raw HTML, imports or inline scripts", () => {
      expect(body).not.toMatch(/^\s*(import|export)\s/m);
      expect(body).not.toMatch(/<[a-z][a-z0-9-]*[\s>/]/);
    });

    it("puts every Answer inside a Check", () => {
      const opens = [...body.matchAll(/<(\/?)(Check|Answer)>/g)].map((m) => m[1] + m[2]);
      let inCheck = false;
      for (const tag of opens) {
        if (tag === "Check") inCheck = true;
        if (tag === "/Check") inCheck = false;
        if (tag === "Answer") expect(inCheck).toBe(true);
      }
    });
  });
});
