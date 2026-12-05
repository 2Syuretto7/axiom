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

test.describe("room between", () => {
  test("finds a rational between, again and again, and the gap never closes", async ({ page }) => {
    const x = await open(page, "rationals", "density-zoom");
    await fitsAndDescribes(page, x.figure);
    await expect(x.status).toHaveAttribute("data-verdict", "start");
    await x.press("Find one between", "between");
    await expect(x.status).toContainText("Between 1/3 and 1/2 lies 5/12, their average");
    await expect(x.status).toContainText("The gap from 1/3 is now 1/12");
    await x.button("Find one between").click();
    await expect(x.status).toContainText("Between 1/3 and 5/12 lies 3/8");
    await times(x.button("Find one between"), 6);
    await expect(x.button("Find one between")).toBeDisabled();
    await expect(x.figure.getByTestId("points")).toHaveAttribute("data-count", "8");
    await expect(x.status).toContainText("The gap from 1/3 is now 1/1536");
    await choose(x.figure, "The mediant", "Find a number between by", "start");
    await x.press("Find one between", "between");
    await expect(x.status).toContainText("Between 1/3 and 1/2 lies 2/5, their mediant");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("place value chart", () => {
  test("moves every digit a place at a time, and keeps them on the chart", async ({ page }) => {
    const x = await open(page, "decimals", "place-value-chart");
    await fitsAndDescribes(page, x.figure);
    const cell = (place: number) => x.figure.locator(`td[data-place="${place}"]`);
    await expect(cell(0)).toHaveAttribute("data-digit", "3");
    await expect(cell(-2)).toHaveAttribute("data-digit", "7");
    await x.press("Multiply by 10", "times");
    await expect(x.status).toContainText("3.47 × 10 = 34.7");
    await expect(x.status).toContainText("every digit moved one place to the left");
    await expect(cell(1)).toHaveAttribute("data-digit", "3");
    await expect(cell(-1)).toHaveAttribute("data-digit", "7");
    await x.button("Multiply by 10").click();
    await expect(x.status).toContainText("3.47 × 100 = 347");
    await expect(x.button("Multiply by 10")).toBeDisabled();
    await x.button("Divide by 10").click();
    await x.button("Divide by 10").click();
    await x.press("Divide by 10", "divided");
    await expect(x.status).toContainText("3.47 ÷ 10 = 0.347");
    await expect(x.button("Divide by 10")).toBeDisabled();
    await choose(x.figure, "0.052", "Number", "start");
    await expect(cell(-2)).toHaveAttribute("data-digit", "5");
    await expect(x.status).toContainText("0.052 has its digits in hundredths, thousandths");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("long division", () => {
  test("stops at a remainder of 0, or repeats from the remainder that comes back", async ({
    page,
  }) => {
    const x = await open(page, "repeating", "long-division");
    await fitsAndDescribes(page, x.figure);
    await expect(x.status).toHaveAttribute("data-verdict", "repeats");
    await expect(x.status).toContainText("1/7 = 0.142857142857");
    await expect(x.status).toContainText("the remainder 1 came back after 6 steps");
    await expect(x.figure.getByTestId("block")).toHaveText("142857");
    await expect(x.figure.getByTestId("steps")).toHaveAttribute("data-steps", "6");
    await x.press("More: denominator", "stops");
    await expect(x.status).toContainText("1/8 = 0.125");
    await expect(x.status).toContainText("the remainder reached 0 after 3 steps");
    await expect(x.figure.getByTestId("block")).toHaveCount(0);
    await times(x.button("Less: denominator"), 2);
    await expect(x.status).toContainText("the block 6 of 1 digit repeats");
    await expect(x.figure.getByTestId("decimal")).toHaveText("1/6 = 0.16");
    await times(x.button("More: numerator"), 5);
    await expect(x.status).toHaveAttribute("data-verdict", "whole");
    await expect(x.status).toContainText("6/6 = 1, a whole number");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("changes in a row", () => {
  test("ends lower after the same percentage back, and returns with the change that undoes it", async ({
    page,
  }) => {
    const x = await open(page, "percentages", "percent-chain");
    await fitsAndDescribes(page, x.figure);
    await expect(x.status).toHaveAttribute("data-verdict", "less");
    await expect(x.status).toContainText("200 up 20% is 240, and 240 down 20% is 192");
    await expect(x.status).toContainText("the two multipliers multiply to 0.96");
    const bars = x.figure.getByTestId("bars").locator("[data-amount]");
    await expect(bars.nth(2)).toHaveAttribute("data-amount", "192");
    await choose(x.figure, "The change that undoes it", "Then", "back");
    await expect(x.status).toContainText("240 down 16 2/3% is 200");
    await choose(x.figure, "Fall", "First", "back");
    await expect(x.status).toContainText("200 down 20% is 160, and 160 up 25% is 200");
    await choose(x.figure, "10%", "Percentage", "back");
    await expect(x.status).toContainText("180 up 11 1/9% is 200");
    await choose(x.figure, "The same percentage back", "Then", "less");
    await expect(x.status).toContainText("180 up 10% is 198");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("proportion tester", () => {
  test("finds direct, inverse and neither from the table", async ({ page }) => {
    const x = await open(page, "ratio", "proportion-tester");
    await fitsAndDescribes(page, x.figure);
    await expect(x.status).toHaveAttribute("data-verdict", "direct");
    await expect(x.status).toContainText("y ÷ x is 14 in every row");
    await expect(x.figure.locator("th[data-steady]")).toHaveText(/y ÷ x/);
    await choose(x.figure, "Workers and days", "Relationship", "inverse");
    await expect(x.status).toContainText("x × y is 24 in every row");
    await expect(x.figure.locator("th[data-steady]")).toHaveText(/x × y/);
    await choose(x.figure, "Taxi fare", "Relationship", "neither");
    await expect(x.status).toContainText("Neither y ÷ x nor x × y stays the same");
    await expect(x.figure.locator("th[data-steady]")).toHaveCount(0);
    await fitsAndDescribes(page, x.figure);
  });
});
