import { expect, test, type Locator, type Page } from "@playwright/test";
import { fitsAndDescribes, openViz } from "./viz-helpers";

/**
 * Every visualisation in Foundations 8, at each size: it fits the screen, it
 * describes itself in words, its controls are big enough to tap, and using it
 * shows what the lesson says it shows.
 */
const open = (page: Page, lesson: string, kind: string) => openViz(page, `f8.${lesson}`, kind);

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

test.describe("odd and even, in letters", () => {
  test("proves each pairing with two letters, and shows one letter ties the numbers", async ({
    page,
  }) => {
    const x = await open(page, "direct-proof", "parity-prover");
    await fitsAndDescribes(page, x.figure);
    const working = x.figure.getByTestId("working");
    await expect(x.status).toHaveAttribute("data-verdict", "proved");
    await expect(working).toHaveAttribute("data-result", "even");
    await expect(working).toContainText("2(a + b + 1)");
    await choose(x.figure, "Product", "Combine by", "proved");
    await expect(working).toHaveAttribute("data-result", "odd");
    await choose(x.figure, "Even", "n is", "proved");
    await expect(working).toHaveAttribute("data-result", "even");
    await choose(x.figure, "One letter", "Letters", "tied");
    await expect(x.status).toContainText("n = m − 1");
    await expect(x.status).toContainText("7 and 6");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("where a big sum forces a big part", () => {
  test("finds the counterexamples below the boundary, and none from 2t − 1", async ({ page }) => {
    const x = await open(page, "contrapositive-proof", "bound-grid");
    await fitsAndDescribes(page, x.figure);
    const grid = x.figure.getByTestId("grid");
    await expect(x.status).toHaveAttribute("data-verdict", "fails");
    await expect(grid.locator('[data-a="4"][data-b="4"]')).toHaveAttribute(
      "data-mark",
      "counterexample",
    );
    await x.press("More: sum bound s", "holds");
    await expect(grid.locator('[data-mark="counterexample"]')).toHaveCount(0);
    await expect(x.status).toContainText("at most 8");
    await x.button("More: part bound t").click();
    await expect(x.status).toHaveAttribute("data-verdict", "fails");
    await expect(grid.locator('[data-mark="counterexample"]')).toHaveCount(3);
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("Euclid's construction", () => {
  test("finds a missing prime, whether or not N itself is prime", async ({ page }) => {
    const x = await open(page, "contradiction", "euclid-machine");
    await fitsAndDescribes(page, x.figure);
    const built = x.figure.getByTestId("construction");
    const prime = (p: string) =>
      x.figure
        .getByRole("group", { name: "Primes on the list" })
        .getByRole("button", { name: p, exact: true });
    await expect(x.status).toHaveAttribute("data-verdict", "prime");
    await expect(built).toHaveAttribute("data-n", "31");
    await expect(async () => {
      await prime("7").click();
      await expect(built).toHaveAttribute("data-n", "211", { timeout: 500 });
    }).toPass();
    await prime("11").click();
    await prime("13").click();
    await expect(built).toHaveAttribute("data-n", "30031");
    await expect(built).toHaveAttribute("data-factors", "59,509");
    await expect(x.status).toHaveAttribute("data-verdict", "composite");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("cases by remainder", () => {
  test("gives a row for each remainder, and finds what an expression never leaves", async ({
    page,
  }) => {
    const x = await open(page, "cases", "case-table");
    await fitsAndDescribes(page, x.figure);
    const cases = x.figure.getByTestId("cases");
    await expect(cases.locator("tbody tr")).toHaveCount(3);
    await expect(cases).toHaveAttribute("data-left", "0,1");
    await expect(x.status).toContainText("never 2");
    await choose(x.figure, "n³ − n", "Expression", "always");
    await x.button("More: divide by").click();
    await expect(cases.locator("tbody tr")).toHaveCount(4);
    await expect(x.status).toHaveAttribute("data-verdict", "some");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("running a claim until it breaks", () => {
  test("holds for a while, then one value refutes the claim", async ({ page }) => {
    const x = await open(page, "disproof", "claim-runner");
    await fitsAndDescribes(page, x.figure);
    const values = x.figure.getByTestId("values");
    await expect(x.status).toHaveAttribute("data-verdict", "start");
    await x.press("Next value", "holding");
    await expect(values).toHaveAttribute("data-count", "1");
    await x.button("Run to a failure").click();
    await expect(x.status).toHaveAttribute("data-verdict", "refuted");
    await expect(values).toHaveAttribute("data-count", "41");
    await expect(values.locator('[data-n="40"]')).toHaveAttribute("data-mark", "fails");
    await expect(x.button("Next value")).toBeDisabled();
    await choose(x.figure, "Fermat", "Claim", "start");
    await x.button("Run to a failure").click();
    await expect(x.status).toHaveAttribute("data-verdict", "refuted");
    await expect(x.status).toContainText("641 × 6,700,417");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("how many solutions", () => {
  test("shows none, exactly one, exactly two and infinitely many", async ({ page }) => {
    const x = await open(page, "existence", "solution-finder");
    await fitsAndDescribes(page, x.figure);
    const search = x.figure.getByTestId("search");
    await expect(x.status).toHaveAttribute("data-verdict", "one");
    await expect(search.locator('[data-x="4"]')).toHaveAttribute("data-mark", "solution");
    await choose(x.figure, "2x = 7", "Equation", "none");
    await expect(search).toHaveAttribute("data-found", "0");
    await choose(x.figure, "x² = 2x", "Equation", "two");
    await expect(search).toHaveAttribute("data-found", "2");
    await choose(x.figure, "2(x + 3) = 2x + 6", "Equation", "infinitely many");
    await expect(search).toHaveAttribute("data-found", "21");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("the pigeonhole principle", () => {
  test("keeps objects apart until there are more than boxes", async ({ page }) => {
    const x = await open(page, "constructive", "pigeonholes");
    await fitsAndDescribes(page, x.figure);
    const boxes = x.figure.getByTestId("boxes");
    await expect(x.status).toHaveAttribute("data-verdict", "start");
    await x.press("Add an object", "apart");
    await times(x.button("Add an object"), 3);
    await expect(boxes).toHaveAttribute("data-objects", "4");
    await expect(x.status).toHaveAttribute("data-verdict", "apart");
    await x.button("Add an object").click();
    await expect(x.status).toHaveAttribute("data-verdict", "forced");
    await expect(boxes).toHaveAttribute("data-fullest", "2");
    await times(x.button("Add an object"), 4);
    await expect(boxes).toHaveAttribute("data-fullest", "3");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("induction as a chain", () => {
  test("reaches what the base and step reach, and nothing without a base", async ({ page }) => {
    const x = await open(page, "induction", "domino-chain");
    await fitsAndDescribes(page, x.figure);
    const chain = x.figure.getByTestId("chain");
    await expect(x.status).toHaveAttribute("data-verdict", "all");
    await expect(chain).toHaveAttribute("data-reached", "21");
    await x.press("More: each reaches", "some");
    await x.button("More: each reaches").click();
    await expect(chain).toHaveAttribute("data-reached", "7");
    await x.button("More: first domino").click();
    await expect(chain.locator('[data-n="19"]')).toHaveAttribute("data-mark", "reached");
    await expect(chain.locator('[data-n="18"]')).toHaveAttribute("data-mark", "not");
    await choose(x.figure, "Missing", "Base case", "none");
    await expect(chain).toHaveAttribute("data-reached", "0");
    await fitsAndDescribes(page, x.figure);
  });
});
