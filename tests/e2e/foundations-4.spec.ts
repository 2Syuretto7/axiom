import { expect, test, type Locator, type Page } from "@playwright/test";
import { fitsAndDescribes, openViz } from "./viz-helpers";

/**
 * Every visualisation in Foundations 4, at each size: it fits the screen, it
 * describes itself in words, its controls are big enough to tap, and using it
 * shows what the lesson says it shows.
 */
const open = (page: Page, lesson: string, kind: string) => openViz(page, `f4.${lesson}`, kind);

const option = (figure: Locator, group: string, label: string) =>
  figure
    .getByRole("group", { name: group, exact: true })
    .getByRole("button", { name: label, exact: true });

/** Picks one option of a choice group, retrying until the page has hydrated. */
async function choose(figure: Locator, label: string, group: string, verdict: string) {
  const status = figure.getByTestId("viz-status");
  await expect(async () => {
    await option(figure, group, label).click();
    await expect(option(figure, group, label)).toHaveAttribute("aria-pressed", "true", {
      timeout: 500,
    });
    await expect(status).toHaveAttribute("data-verdict", verdict, { timeout: 500 });
  }).toPass();
}

async function times(button: Locator, n: number) {
  for (let i = 0; i < n; i++) await button.click();
}

test.describe("below zero", () => {
  test("lands below zero where whole numbers ran out, and back above", async ({ page }) => {
    const x = await open(page, "negatives", "below-zero");
    await fitsAndDescribes(page, x.figure);
    await expect(x.status).toHaveAttribute("data-verdict", "below-zero");
    await expect(x.status).toContainText("3 − 5 = −2");
    await expect(x.status).toContainText("−2 + 5 = 3");
    await expect(x.figure.locator("[data-hop]")).toHaveCount(5);
    await x.press("Less: hop back", "below-zero");
    await x.button("Less: hop back").click();
    await expect(x.status).toHaveAttribute("data-verdict", "zero");
    await x.button("Less: hop back").click();
    await expect(x.status).toHaveAttribute("data-verdict", "above-zero");
    await expect(x.status).toContainText("3 − 2 = 1");
    await times(x.button("More: hop back"), 10);
    await expect(x.status).toContainText("3 − 12 = −9");
    await expect(x.figure.locator('[data-point="-9"]')).toHaveCount(1);
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("order on the line", () => {
  test("puts −7 below −2, and turns the order round for opposites", async ({ page }) => {
    const x = await open(page, "number-line", "integer-order");
    await fitsAndDescribes(page, x.figure);
    await expect(x.status).toHaveAttribute("data-verdict", "less");
    await expect(x.status).toContainText("−7 lies to the left of −2, so −7 < −2");
    await choose(x.figure, "Their opposites", "Show", "reversed");
    await expect(x.status).toContainText("7 > 2");
    await expect(x.figure.locator('[data-point="7"]')).toHaveCount(1);
    await expect(x.figure.locator('[data-point="2"]')).toHaveCount(1);
    await times(x.figure.getByRole("button", { name: "More: first number" }), 5);
    await expect(x.status).toHaveAttribute("data-verdict", "equal");
    await choose(x.figure, "The numbers", "Show", "equal");
    await x.figure.getByRole("button", { name: "More: first number" }).click();
    await expect(x.status).toHaveAttribute("data-verdict", "greater");
    await expect(x.status).toContainText("−1 > −2");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("integer hops", () => {
  test("subtracts a negative by moving right, and adds one by moving left", async ({ page }) => {
    const x = await open(page, "adding", "integer-hops");
    await fitsAndDescribes(page, x.figure);
    await expect(x.status).toHaveAttribute("data-verdict", "subtract-positive");
    await expect(x.status).toContainText("−3 − (−4) = −3 + 4 = 1");
    await expect(x.figure.locator("[data-hop]")).toHaveCount(4);
    await expect(x.figure.locator('[data-hop="-3>-2"]')).toHaveCount(1);
    await choose(x.figure, "Add", "Operation", "add-negative");
    await expect(x.status).toContainText("−3 + (−4) = −7");
    await expect(x.figure.locator('[data-hop="-3>-4"]')).toHaveCount(1);
    await times(x.figure.getByRole("button", { name: "More: second number" }), 7);
    await expect(x.status).toHaveAttribute("data-verdict", "add-zero");
    await expect(x.status).toContainText("−3 + 3 = 0");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("sign pattern", () => {
  test("carries the table for −2 past zero to positive products", async ({ page }) => {
    const x = await open(page, "multiplying", "sign-pattern");
    await fitsAndDescribes(page, x.figure);
    const row = (k: number) => x.figure.locator(`[data-k="${k}"]`);
    await expect(x.status).toHaveAttribute("data-verdict", "rises");
    await expect(x.figure.locator("[data-k]")).toHaveCount(7);
    await expect(row(-3)).toHaveAttribute("data-product", "6");
    await expect(x.status).toContainText("(−2) × (−3) = 6");
    // −2, then −1, then 0: the table for 0 is flat.
    await x.press("More: number", "flat");
    await expect(row(-3)).toHaveAttribute("data-product", "0");
    await times(x.button("More: number"), 2);
    await expect(x.status).toHaveAttribute("data-verdict", "falls");
    await expect(row(-3)).toHaveAttribute("data-product", "-6");
    await expect(x.status).toContainText("2 × (−3) = −6");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("distance on the line", () => {
  test("measures a distance either way round, and the triangle inequality", async ({ page }) => {
    const x = await open(page, "absolute-value", "distance-line");
    await fitsAndDescribes(page, x.figure);
    const span = x.figure.getByTestId("span");
    await expect(x.status).toHaveAttribute("data-verdict", "apart");
    await expect(x.status).toContainText("|−3 − 5| = |5 − (−3)| = 8");
    await expect(span).toHaveAttribute("data-from", "-3");
    await expect(span).toHaveAttribute("data-to", "5");
    await choose(x.figure, "Sum and sizes", "Show", "less");
    await expect(x.status).toContainText("|−3 + 5| = 2");
    await expect(x.status).toContainText("|−3| + |5| = 8");
    await times(x.figure.getByRole("button", { name: "Less: second number" }), 6);
    await expect(x.status).toHaveAttribute("data-verdict", "equal");
    await expect(x.status).toContainText("|−3 + (−1)| = 4");
    await fitsAndDescribes(page, x.figure);
  });
});
