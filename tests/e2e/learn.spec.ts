import { readFileSync } from "node:fs";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { parse } from "yaml";

/**
 * The whole Learn loop in a real browser: Learn opens Counting, the lesson
 * leads to its practice set, every question is answered (with a hint, a
 * wrong answer and a shown solution along the way) at laptop, tablet and
 * phone widths, and the set ends with a summary and the way on.
 *
 * Axiom has one learner, so this runs once, in the laptop project, and
 * changes the window size as it goes instead of running three times at once.
 */

type Key =
  | { kind: "expression"; expected: string }
  | { kind: "choice"; correct: number[]; options: string[] };
type ItemFile = { items: Array<{ id: string; answer: Key }> };

const keys = new Map(
  (parse(readFileSync("content/items/foundations-1/counting.yaml", "utf8")) as ItemFile).items.map(
    (i) => [i.id, i.answer],
  ),
);

const SIZES = [
  { width: 1440, height: 900 },
  { width: 768, height: 1024 },
  { width: 375, height: 812 },
];

async function noHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow, "page scrolls sideways").toBeLessThanOrEqual(0);
}

async function answer(page: Page, question: Locator, key: Key, right: boolean) {
  if (key.kind === "expression") {
    const field = question.locator("math-field");
    await field.waitFor();
    await field.evaluate((el) => {
      (el as unknown as { value: string }).value = "";
    });
    await field.click();
    await expect(field).toBeFocused();
    await page.evaluate(() => {
      const w = window as unknown as { mathVirtualKeyboard?: { hide(): void } };
      w.mathVirtualKeyboard?.hide();
    });
    await page.keyboard.type(right ? key.expected : "987");
  } else {
    const inputs = question.locator("input[type=radio], input[type=checkbox]");
    const wanted = right
      ? key.correct
      : [key.options.findIndex((_, i) => !key.correct.includes(i))];
    for (const i of wanted) await inputs.nth(i).check();
  }
  await question.getByRole("button", { name: "Check" }).click();
  await expect(question.getByTestId("result")).toContainText(right ? "Correct" : "Not yet");
}

test("Learn teaches Counting and practises it", async ({ page }, info) => {
  test.skip(info.project.name !== "laptop", "One learner: the loop runs once, at every size.");
  test.setTimeout(120_000);

  await page.goto("/");
  await expect(page.getByTestId("learn-line")).toContainText("Counting");
  await page.getByRole("button", { name: "Learn" }).click();

  await page.waitForURL(/\/(lessons\/f1\.counting|practice\/)/);
  if (page.url().includes("/lessons/")) {
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Counting");
    await expect(page.getByText("Nine questions: five quick and four slow.")).toBeVisible();
    await page.getByRole("button", { name: "Start practice" }).click();
    await page.waitForURL(/\/practice\//);
  }

  for (let n = 0; ; n++) {
    const question = page.locator("section[data-template]");
    const summary = page.getByRole("heading", { name: "Practice done" });
    await expect(question.or(summary)).toBeVisible();
    if (await summary.isVisible()) break;

    await page.setViewportSize(SIZES[Math.min(2, Math.floor(n / 3))]);
    const id = await question.getAttribute("data-template");
    const key = keys.get(id ?? "");
    expect(key, `answer key for ${id}`).toBeTruthy();

    if (n === 0) {
      await question.getByRole("button", { name: "Hint" }).click();
      await expect(question.getByRole("list", { name: "Hints" })).toBeVisible();
    }
    if (n === 1) {
      await answer(page, question, key!, false);
      await question.getByRole("button", { name: "Show solution" }).click();
    } else {
      await answer(page, question, key!, true);
    }
    await expect(question.getByTestId("solution")).toBeVisible();
    await expect(question.getByRole("button", { name: "Check" })).toHaveCount(0);
    await noHorizontalOverflow(page);
    await question.getByRole("button", { name: /^(Next question|Finish)$/ }).click();
    await expect(page.locator(`section[data-template="${id}"]`)).toHaveCount(0);
  }

  await expect(page.getByText(/\d of \d+ right first time\./)).toBeVisible();
  await expect(page.getByRole("listitem").filter({ hasText: "Counting" })).toBeVisible();
  await noHorizontalOverflow(page);

  // One wrong answer is not mastery yet: Learn brings more practice before anything new.
  await page.setViewportSize(SIZES[0]);
  await page.getByRole("button", { name: "Learn" }).click();
  await page.waitForURL(/\/practice\//);
  await expect(page.getByText("Review · Counting")).toBeVisible();
});

test("an unknown practice set is not found", async ({ page }) => {
  await page.goto("/practice/00000000-0000-4000-8000-000000000000");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Nothing here.");
});
