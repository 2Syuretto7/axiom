import { expect, test, type Locator, type Page } from "@playwright/test";
import { fitsAndDescribes, openViz } from "./viz-helpers";

/**
 * Every visualisation in Foundations 6, at each size: it fits the screen, it
 * describes itself in words, its controls are big enough to tap, and using it
 * shows what the lesson says it shows.
 */
const open = (page: Page, lesson: string, kind: string) => openViz(page, `f6.${lesson}`, kind);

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

/** The horizontal centre of a mark on a number line, in pixels. */
const centre = async (mark: Locator) => {
  const box = (await mark.boundingBox())!;
  return box.x + box.width / 2;
};

const MINUS = "−";

test.describe("both sides at once", () => {
  test("keeps the order when adding, reverses it for a negative and loses it for 0", async ({
    page,
  }) => {
    const x = await open(page, "inequalities", "inequality-mover");
    await fitsAndDescribes(page, x.figure);
    const a = x.figure.locator('[data-mark="a"]');
    const b = x.figure.locator('[data-mark="b"]');
    await expect(x.status).toHaveAttribute("data-verdict", "reversed");
    await expect(x.status).toContainText(`${MINUS}6 > ${MINUS}15`);
    expect(await centre(a)).toBeGreaterThan(await centre(b));
    await x.press("More: number", "reversed");
    await x.button("More: number").click();
    await x.button("More: number").click();
    await expect(x.status).toHaveAttribute("data-verdict", "lost");
    await expect(x.status).toContainText("0 = 0");
    await x.button("More: number").click();
    await expect(x.status).toHaveAttribute("data-verdict", "kept");
    await expect(x.status).toContainText("2 < 5");
    expect(await centre(a)).toBeLessThan(await centre(b));
    await choose(x.figure, "Add", "To both sides", "kept");
    await choose(x.figure, `${MINUS}6 < ${MINUS}3`, "Start from", "kept");
    for (let i = 0; i < 5; i++) await x.button("Less: number").click();
    await expect(x.button("Less: number")).toBeDisabled();
    await expect(x.status).toContainText(`Add ${MINUS}4 to both: ${MINUS}10 < ${MINUS}7`);
    await expect(x.status).toHaveAttribute("data-verdict", "kept");
    await choose(x.figure, "Multiply by", "To both sides", "reversed");
    await expect(x.status).toContainText("24 > 12");
    expect(await centre(a)).toBeGreaterThan(await centre(b));
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("what rounds to the same", () => {
  test("rounds halfway up and the smallest step below it down", async ({ page }) => {
    const x = await open(page, "rounding", "rounding-bounds");
    await fitsAndDescribes(page, x.figure);
    const stretch = x.figure.getByTestId("stretch");
    await expect(x.status).toHaveAttribute("data-verdict", "up");
    await expect(x.status).toContainText("26.47 to one decimal place is 26.5");
    await expect(stretch).toHaveAttribute("data-lower", "26.45");
    await expect(stretch).toHaveAttribute("data-upper", "26.55");
    await x.press("Nudge down", "up");
    await expect(x.figure.getByTestId("number")).toHaveText("26.46");
    await x.button("Nudge down").click();
    await expect(x.status).toHaveAttribute("data-verdict", "halfway");
    await expect(x.status).toContainText("exactly halfway");
    await x.button("Nudge down").click();
    await expect(x.status).toHaveAttribute("data-verdict", "down");
    await expect(x.status).toContainText("26.44 to one decimal place is 26.4");
    await expect(stretch).toHaveAttribute("data-lower", "26.35");
    await expect(stretch).toHaveAttribute("data-upper", "26.45");
    await choose(x.figure, "Nearest ten", "Round", "up");
    await expect(x.status).toContainText("is 30");
    await expect(x.status).toContainText("at most 5");
    await expect(stretch).toHaveAttribute("data-lower", "25");
    await expect(stretch).toHaveAttribute("data-upper", "35");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("powers of ten", () => {
  test("compares orders of magnitude, and divides to say how many times", async ({ page }) => {
    const x = await open(page, "magnitude", "magnitude-ladder");
    await fitsAndDescribes(page, x.figure);
    const sizes = x.figure.getByTestId("sizes");
    await expect(x.status).toHaveAttribute("data-verdict", "larger");
    await expect(x.status).toContainText("Orders of magnitude 8 and 3, which differ by 5");
    await expect(x.status).toContainText("roughly 43,000 times");
    await expect(sizes).toContainText("384,400,000");
    await expect(sizes).toContainText("8,849");
    await choose(x.figure, "Atom", "Compare", "smaller");
    await expect(x.status).toContainText(`Orders of magnitude ${MINUS}10 and 3`);
    await expect(x.status).toContainText("the second is about 8.8");
    await expect(sizes).toContainText("0.0000000001");
    expect(await centre(x.figure.locator('[data-mark="1"]'))).toBeLessThan(
      await centre(x.figure.locator('[data-mark="2"]')),
    );
    await choose(x.figure, "Everest", "Compare", "same");
    await expect(x.status).toContainText("Choose two different lengths");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("trapping a square root", () => {
  test("never lands on root 2, and lands on root 9 at once", async ({ page }) => {
    const x = await open(page, "irrational", "root-squeeze");
    await fitsAndDescribes(page, x.figure);
    const steps = x.figure.getByTestId("steps");
    await expect(x.status).toHaveAttribute("data-verdict", "trapped");
    await expect(steps).toHaveAttribute("data-count", "3");
    await expect(steps).toContainText("1.9881 < 2 < 2.0164");
    await expect(x.status).toContainText("between 1.41 and 1.42");
    await expect(async () => {
      await x.button("Next digit").click();
      await expect(steps).toHaveAttribute("data-count", "4", { timeout: 500 });
    }).toPass();
    await expect(x.status).toContainText("between 1.414 and 1.415");
    await choose(x.figure, "9", "Square root of", "exact");
    await expect(steps).toHaveAttribute("data-count", "1");
    await expect(x.status).toContainText("√9 = 3");
    await expect(x.button("Next digit")).toBeDisabled();
    await choose(x.figure, "5", "Square root of", "trapped");
    await expect(x.status).toContainText("between 2 and 3");
    await fitsAndDescribes(page, x.figure);
  });
});
