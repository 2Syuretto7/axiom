import { expect, test, type Locator, type Page } from "@playwright/test";
import { fitsAndDescribes, openViz } from "./viz-helpers";

/**
 * Every visualisation in Foundations 5, at each size: it fits the screen, it
 * describes itself in words, its controls are big enough to tap, and using it
 * shows what the lesson says it shows.
 */
const open = (page: Page, lesson: string, kind: string) => openViz(page, `f5.${lesson}`, kind);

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

/** The width of a strip's shaded part, in pixels. */
const shaded = async (strip: Locator) => (await strip.locator("[data-fill]").boundingBox())!.width;

test.describe("fraction bar", () => {
  test("shades equal parts, runs on into a second whole, and never cuts into no parts", async ({
    page,
  }) => {
    const x = await open(page, "fractions", "fraction-bar");
    await fitsAndDescribes(page, x.figure);
    await expect(x.status).toHaveAttribute("data-verdict", "proper");
    await expect(x.status).toContainText("3/4: 3 of 4 equal parts");
    await expect(x.status).toContainText("4 × 3/4 = 3");
    await expect(x.figure.locator("[data-strip]")).toHaveCount(1);
    await expect(x.figure.locator("[data-strip]")).toHaveAttribute("data-shaded", "3");
    await x.press("More: numerator", "whole");
    await expect(x.status).toContainText("exactly 1 whole");
    await times(x.button("More: numerator"), 3);
    await expect(x.status).toHaveAttribute("data-verdict", "improper");
    await expect(x.status).toContainText("which is 1 whole and 3/4 more, since 7 ÷ 4 is 1");
    await expect(x.figure.getByTestId("wholes")).toHaveAttribute("data-wholes", "2");
    await times(x.button("Less: denominator"), 3);
    await expect(x.button("Less: denominator")).toBeDisabled();
    await expect(x.status).toContainText("exactly 7 wholes");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("equivalent bars", () => {
  test("cuts every part again and shades the same length", async ({ page }) => {
    const x = await open(page, "equivalent", "equivalent-bars");
    await fitsAndDescribes(page, x.figure);
    const coarse = x.figure.getByTestId("coarse");
    const fine = x.figure.getByTestId("fine");
    await expect(x.status).toHaveAttribute("data-verdict", "cut");
    await expect(x.status).toContainText("3/4 = 6/8");
    await expect(fine.locator("[data-strip]")).toHaveAttribute("data-parts", "8");
    expect(Math.abs((await shaded(coarse)) - (await shaded(fine)))).toBeLessThan(1);
    await x.button("More: cut each part into").click();
    await expect(x.status).toContainText("3/4 = 9/12");
    expect(Math.abs((await shaded(coarse)) - (await shaded(fine)))).toBeLessThan(1);
    await times(x.button("Less: cut each part into"), 2);
    await expect(x.status).toHaveAttribute("data-verdict", "uncut");
    await x.button("Less: numerator").click();
    await expect(x.status).toContainText("In lowest terms it is 1/2");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("fraction compare", () => {
  test("compares over the least common denominator, and puts the mediant between", async ({
    page,
  }) => {
    const x = await open(page, "comparing", "fraction-compare");
    await fitsAndDescribes(page, x.figure);
    await expect(x.status).toHaveAttribute("data-verdict", "greater");
    await expect(x.status).toContainText("Over the least common denominator, 24");
    await expect(x.status).toContainText("5/8 = 15/24");
    await expect(x.status).toContainText("7/12 = 14/24");
    await expect(x.status).toContainText("5/8 > 7/12");
    await choose(x.figure, "Mediant", "Show", "mediant-between");
    await expect(x.status).toContainText("(5 + 7)/(8 + 12) = 12/20, which is 3/5");
    await times(x.button("Less: second numerator"), 2);
    await times(x.button("Less: second denominator"), 4);
    await expect(x.status).toHaveAttribute("data-verdict", "mediant-equal");
    await expect(x.status).toContainText("the mediant equals both");
    await choose(x.figure, "Common denominator", "Show", "equal");
    await expect(x.status).toContainText("5/8 = 5/8");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("fraction adder", () => {
  test("adds over one denominator, and never gives the mediant", async ({ page }) => {
    const x = await open(page, "adding-fractions", "fraction-adder");
    await fitsAndDescribes(page, x.figure);
    await expect(x.status).toHaveAttribute("data-verdict", "under-one");
    await expect(x.status).toContainText("1/2 + 1/3");
    await expect(x.status).toContainText("3/6 + 2/6 = 5/6");
    await expect(x.status).toContainText(
      "Adding tops and bottoms would give 2/5, less than the sum",
    );
    await x.press("More: second numerator", "over-one");
    await expect(x.status).toContainText("3/6 + 4/6 = 7/6");
    await expect(x.figure.getByTestId("sum")).toHaveAttribute("data-wholes", "2");
    await x.button("Less: second numerator").click();
    await x.button("Less: second denominator").click();
    await expect(x.status).toHaveAttribute("data-verdict", "one");
    await expect(x.status).toContainText("1/2 + 1/2 = 2/2, which is 1");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("area model", () => {
  test("takes a fraction of a fraction as rows of columns", async ({ page }) => {
    const x = await open(page, "multiplying-fractions", "area-model");
    await fitsAndDescribes(page, x.figure);
    const area = x.figure.getByTestId("area");
    await expect(x.status).toHaveAttribute("data-verdict", "part-of-it");
    await expect(area).toHaveAttribute("data-both", "8");
    await expect(area).toHaveAttribute("data-total", "15");
    await expect(
      x.figure.locator('[data-cell][data-shaded="true"][data-taken="true"]'),
    ).toHaveCount(8);
    await expect(x.status).toContainText("2/3 × 4/5 = 8/15");
    await x.press("More: first numerator", "all-of-it");
    await expect(x.status).toContainText("3/3 × 4/5 = 12/15, which is 4/5");
    await times(x.button("Less: first numerator"), 3);
    await expect(x.status).toHaveAttribute("data-verdict", "zero");
    await expect(area).toHaveAttribute("data-both", "0");
    await fitsAndDescribes(page, x.figure);
  });
});
