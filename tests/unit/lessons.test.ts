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
import { splitLesson } from "@/lib/content/sections";
import { FORMATS_ENFORCED, formatBreaches } from "@/lib/content/formats";
import { validateContent } from "@/lib/content/validate";
import { checkAnswer } from "@/lib/assess/check";
import type { Answer, AnswerSpec } from "@/lib/assess/answers";
import { toPublicItem } from "@/lib/assess/public-item";
import { renderMarkdown } from "@/lib/math/markdown";

const content = loadContent();

describe("content", () => {
  it("has at least one batch and one lesson", () => {
    expect(content.batches.length).toBeGreaterThan(0);
    expect(content.lessons.length).toBeGreaterThan(0);
  });

  it("obeys every graph rule", () => {
    expect(validateContent(content)).toEqual([]);
  });

  /**
   * Questions not yet in their format (four options for System One, typed
   * answers for System Two), in batches still to be rewritten. A rewrite
   * lowers its batch's count and then enforces the formats there; nothing
   * may raise one.
   */
  const NOT_YET_IN_FORMAT: Record<string, number> = {
    "foundations-1": 83,
    "foundations-2": 86,
    "foundations-3": 114,
  };

  it("adds no question outside its System One or System Two format", () => {
    const counts: Record<string, number> = {};
    for (const b of formatBreaches(content)) {
      const batch = b.batch ?? "";
      counts[batch] = (counts[batch] ?? 0) + 1;
    }
    for (const [batch, n] of Object.entries(counts)) {
      expect(FORMATS_ENFORCED.has(batch), `${batch} is held to the formats`).toBe(false);
      expect(n, `questions in ${batch} not yet in their format`).toBeLessThanOrEqual(
        NOT_YET_IN_FORMAT[batch] ?? 0,
      );
    }
  });

  describe.each(content.lessons.map((l) => [l.id, l] as const))("lesson %s", (_id, lesson) => {
    const source = readFileSync(lesson.file, "utf8");
    const { body } = splitFrontMatter(source);

    it("compiles and renders, part by part as the page sets it", async () => {
      const parts = splitLesson(body);
      expect(parts.flatMap((p) => (p.heading === null ? [] : [p.heading]))).toEqual(
        lesson.sections,
      );
      const html = (
        await Promise.all(
          parts.map(async (p) =>
            renderToStaticMarkup(
              createElement(await compileLesson(p.source), { components: lessonComponents }),
            ),
          ),
        )
      ).join("");
      // Every section heading the content names is a heading on the page, as written.
      for (const h of lesson.sections) {
        expect(html).toContain(`<h2 class="mt-14 mb-5 text-h4">${escapeHtml(h)}</h2>`);
      }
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

  describe.each(content.items.map((i) => [i.id, i] as const))("item %s", (_id, item) => {
    it("accepts its own answer", () => {
      const answer = keyAnswer(item.answer);
      if (answer) expect(checkAnswer(item.answer, answer).correct).toBe(true);
    });

    it("typesets cleanly and never sends the answer to the browser", () => {
      const pub = toPublicItem(item.id, item.prompt, item.answer);
      expect(pub.promptHtml).not.toContain("katex-error");
      expect(JSON.stringify(pub)).not.toContain('"correct"');
      expect(JSON.stringify(pub)).not.toContain('"expected"');
      // An option that is a formula is named in plain text, since typeset maths alone has no name.
      if (pub.kind === "choice")
        pub.optionsLabel.forEach((label, i) => {
          if (label !== null) expect(label.trim(), pub.optionsHtml[i]).not.toBe("");
        });
      for (const text of [...item.hints, item.solution]) {
        expect(text).not.toMatch(/\$\$|<[a-z]/);
      }
    });

    it("keeps every formula short enough for one line of a phone", () => {
      // A formula does not break across lines, so a long one pushes past a 375px screen.
      const options = item.answer.kind === "choice" ? item.answer.options : [];
      for (const text of [item.prompt, item.solution, ...item.hints, ...options]) {
        for (const m of text.matchAll(/\$([^$]+)\$/g)) {
          const visible = m[1].replace(/\\[a-zA-Z]+/g, "x").replace(/[{}]/g, "");
          expect(visible.length, m[1]).toBeLessThanOrEqual(30);
        }
      }
    });
  });
});

describe.each(content.capstones.map((c) => [c.id, c] as const))("capstone %s", (_id, capstone) => {
  const texts = [capstone.brief, ...capstone.parts.flatMap((p) => [p.prompt, p.solution])];

  it("typesets its brief, prompts and solutions cleanly", () => {
    for (const text of texts) {
      expect(renderMarkdown(text)).not.toContain("katex-error");
      expect(text).not.toMatch(/\$\$|<[a-z]/);
    }
  });

  it("keeps every formula short enough for one line of a phone", () => {
    for (const text of texts) {
      for (const m of text.matchAll(/\$([^$]+)\$/g)) {
        const visible = m[1].replace(/\\[a-zA-Z]+/g, "x").replace(/[{}]/g, "");
        expect(visible.length, m[1]).toBeLessThanOrEqual(30);
      }
    }
  });

  it("closes only concepts that a published or visible lesson teaches", () => {
    const taught = new Set(content.lessons.flatMap((l) => l.teaches));
    for (const id of capstone.closes) expect(taught.has(id), id).toBe(true);
  });
});

/** The answer an item's own key gives, for the kinds that have one. */
function keyAnswer(spec: AnswerSpec): Answer | null {
  switch (spec.kind) {
    case "expression":
      return { kind: "expression", latex: spec.expected };
    case "word":
      return { kind: "word", text: spec.expected };
    case "choice":
      return { kind: "choice", selected: spec.correct };
    default:
      return null;
  }
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;");
}
