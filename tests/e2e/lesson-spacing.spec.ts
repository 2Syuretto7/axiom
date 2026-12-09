import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { doubledRules } from "./support/rules";

/**
 * Every lesson keeps one rhythm (app/globals.css, "The rhythm of a lesson"):
 *
 * - text follows text 20px apart, and a heading sits 20px above what follows;
 * - a block or figure has a rule above and below, 20px inside each, and
 *   stands 40px clear of the prose around it; blocks in a row share a rule;
 * - inside a block, its paragraphs are 20px apart too;
 * - no empty paragraph adds a gap of its own;
 * - no rule is drawn twice: a table, a figure or the start of the questions
 *   just before a block leaves the rule between them to the block, and the
 *   lesson ends with its last block's rule (tests/e2e/support/rules.ts).
 *
 * Each lesson in content/lessons is measured, so new lessons are covered.
 */
const LESSONS = readdirSync("content/lessons", { recursive: true })
  .map(String)
  .filter((f) => f.endsWith(".mdx"))
  .map((f) => readFileSync(join("content/lessons", f), "utf8").match(/^id:\s*(\S+)/m)?.[1])
  .filter((id): id is string => Boolean(id))
  .sort();

test("finds the lessons to measure", () => {
  expect(LESSONS.length).toBeGreaterThan(0);
});

for (const id of LESSONS) {
  test(`${id} keeps one rhythm between paragraphs and blocks`, async ({ page }) => {
    await page.goto(`/lessons/${id}`);
    await expect(page.locator(".lesson-body")).toBeVisible();

    const problems = await page.evaluate(() => {
      const STEP = 20;
      const CLEAR = 40;
      const bad: string[] = [];
      const name = (el: Element) => {
        const text = (el.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 40);
        return `<${el.tagName.toLowerCase()}> "${text}"`;
      };
      const shown = (el: Element) =>
        getComputedStyle(el).display !== "none" && el.getBoundingClientRect().height > 0;
      const isFrame = (el: Element) => el.classList.contains("lesson-frame");
      const isHeading = (el: Element) => /^H[1-6]$/.test(el.tagName);
      const gap = (a: Element, b: Element) =>
        Math.round(b.getBoundingClientRect().top - a.getBoundingClientRect().bottom);

      const body = document.querySelector(".lesson-body");
      if (!body) return ["no lesson body"];

      for (const p of Array.from(body.querySelectorAll("p"))) {
        if (!p.textContent?.trim() && p.children.length === 0) {
          bad.push(
            `empty paragraph after ${p.previousElementSibling ? name(p.previousElementSibling) : "the start"}`,
          );
        }
      }

      // The page's flow: prose, headings, blocks and figures.
      const flow = Array.from(body.children).filter(shown);
      for (let i = 1; i < flow.length; i++) {
        const [a, b] = [flow[i - 1], flow[i]];
        const want = isHeading(b)
          ? Math.round(parseFloat(getComputedStyle(b).marginTop))
          : isFrame(a) && isFrame(b)
            ? -1
            : isHeading(a)
              ? STEP
              : isFrame(a) || isFrame(b)
                ? CLEAR
                : STEP;
        const got = gap(a, b);
        if (got !== want) bad.push(`${got}px, not ${want}px, between ${name(a)} and ${name(b)}`);
      }

      // Inside each block: a step inside each rule, and a step between paragraphs.
      for (const frame of Array.from(body.querySelectorAll(".lesson-frame"))) {
        const box = frame.getBoundingClientRect();
        const parts = Array.from(frame.children).filter(shown);
        const first = parts[0].getBoundingClientRect();
        const last = parts[parts.length - 1].getBoundingClientRect();
        const top = Math.round(
          first.top - box.top - parseFloat(getComputedStyle(frame).borderTopWidth),
        );
        const bottom = Math.round(
          box.bottom - parseFloat(getComputedStyle(frame).borderBottomWidth) - last.bottom,
        );
        if (top !== STEP) bad.push(`${top}px inside the top rule of ${name(frame)}`);
        if (bottom !== STEP) bad.push(`${bottom}px inside the bottom rule of ${name(frame)}`);
        if (getComputedStyle(frame).borderBottomStyle === "none") {
          bad.push(`no rule under ${name(frame)}`);
        }
        if (!frame.classList.contains("lesson-block")) continue;
        const content = frame.children[1];
        const kids = Array.from(content?.children ?? []).filter(shown);
        for (let i = 1; i < kids.length; i++) {
          const got = gap(kids[i - 1], kids[i]);
          if (got !== STEP) {
            bad.push(`${got}px, not ${STEP}px, between ${name(kids[i - 1])} and ${name(kids[i])}`);
          }
        }
      }
      return bad;
    });

    expect(problems).toEqual([]);
    expect(await doubledRules(page, "body")).toEqual([]);
  });
}
