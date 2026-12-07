import { expect, test, type Locator, type Page } from "@playwright/test";
import { fitsAndDescribes, openViz, sortCards } from "./viz-helpers";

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

test.describe("building a sequence", () => {
  test("works each row out from the rows above it", async ({ page }) => {
    const x = await open(page, "recursive", "recursion-table");
    await fitsAndDescribes(page, x.figure);
    const table = x.figure.getByTestId("recursion");
    await expect(table).toHaveAttribute("data-last", "120");
    await choose(x.figure, "Powers of 2", "Sequence", "power");
    await expect(table).toHaveAttribute("data-last", "32");
    await x.button("More: rows").click();
    await expect(table).toHaveAttribute("data-last", "64");
    await choose(x.figure, "Factorials", "Sequence", "factorial");
    await expect(table).toHaveAttribute("data-last", "720");
    await expect(table.locator('[data-n="6"]')).toContainText("6 × 120");
    await choose(x.figure, "Fibonacci", "Sequence", "fibonacci");
    await expect(table.locator('[data-n="7"]')).toHaveAttribute("data-value", "13");
    await expect(table.locator('[data-n="7"]')).toContainText("8 + 5");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("splitting into primes", () => {
  test("splits until only primes are left, one split fewer than the primes", async ({ page }) => {
    const x = await open(page, "strong-induction", "factor-splitter");
    await fitsAndDescribes(page, x.figure);
    const splits = x.figure.getByTestId("splits");
    await expect(x.status).toHaveAttribute("data-verdict", "product");
    await expect(splits).toHaveAttribute("data-primes", "4");
    await expect(splits).toHaveAttribute("data-splits", "3");
    await expect(x.status).toContainText("60 = 2 × 2 × 3 × 5");
    await choose(x.figure, "96", "Number", "product");
    await expect(splits).toHaveAttribute("data-primes", "6");
    await choose(x.figure, "97", "Number", "prime");
    await expect(splits).toHaveAttribute("data-splits", "0");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("looking for the least member", () => {
  test("finds one in a set of whole numbers, and none for the integers or the fractions", async ({
    page,
  }) => {
    const x = await open(page, "well-ordering", "least-member");
    await fitsAndDescribes(page, x.figure);
    const search = x.figure.getByTestId("search");
    await expect(x.status).toHaveAttribute("data-verdict", "found");
    await expect(search).toHaveAttribute("data-least", "105");
    await choose(x.figure, "n with n² > 50", "Set", "found");
    await expect(search).toHaveAttribute("data-least", "8");
    await choose(x.figure, "n with n² < 0", "Set", "empty");
    await choose(x.figure, "Negative integers", "Set", "unbounded");
    await expect(search).toHaveAttribute("data-least", "none");
    await choose(x.figure, "Fractions above 0", "Set", "no-least");
    await expect(search).toContainText("1/32");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("the horse step", () => {
  test("shares horses from three up, and none in the step from one to two", async ({ page }) => {
    const x = await open(page, "induction-errors", "horse-step");
    await fitsAndDescribes(page, x.figure);
    const horses = x.figure.getByTestId("horses");
    await expect(x.status).toHaveAttribute("data-verdict", "holds");
    await expect(horses).toHaveAttribute("data-shared", "2");
    await expect(horses.locator('[data-horse="1"]')).toHaveAttribute("data-group", "first");
    await expect(horses.locator('[data-horse="4"]')).toHaveAttribute("data-group", "second");
    await x.press("Less: horses in the group", "breaks");
    await expect(horses).toHaveAttribute("data-shared", "0");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("sentences by their form", () => {
  test("marks a wrong sort, then accepts the right one", async ({ page }) => {
    await sortCards(page, "f8.categorical", "form-sorter", [
      ["Whales are mammals.", "A: all"],
      ["Nothing that glitters is gold.", "E: no"],
      ["There are birds that cannot fly.", "O: some not"],
      ["Only members may vote.", "A: all"],
      ["Not every prime is odd.", "O: some not"],
      ["At least one philosopher is a logician.", "I: some"],
      ["All that glitters is not gold.", "O: some not"],
      ["No reptile has fur.", "E: no"],
    ]);
  });
});

test.describe("the square of opposition", () => {
  test("settles every corner from a true universal, and only the contradictory without import", async ({
    page,
  }) => {
    const x = await open(page, "square", "opposition-square");
    await fitsAndDescribes(page, x.figure);
    const square = x.figure.getByTestId("square");
    const corner = (f: string) => square.locator(`[data-corner="${f}"]`);
    await expect(x.status).toHaveAttribute("data-verdict", "all");
    await expect(corner("E")).toHaveAttribute("data-value", "false");
    await expect(corner("I")).toHaveAttribute("data-value", "true");
    await expect(corner("O")).toHaveAttribute("data-value", "false");
    await choose(x.figure, "I", "Given", "one");
    await expect(corner("E")).toHaveAttribute("data-value", "false");
    await expect(corner("A")).toHaveAttribute("data-value", "undetermined");
    await choose(x.figure, "False", "It is", "all");
    await expect(corner("A")).toHaveAttribute("data-value", "false");
    await expect(corner("O")).toHaveAttribute("data-value", "true");
    await choose(x.figure, "Modern", "Reading", "one");
    await expect(corner("O")).toHaveAttribute("data-value", "undetermined");
    await expect(corner("E")).toHaveAttribute("data-value", "true");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("the syllogism builder", () => {
  test("finds Barbara valid, AAA-2 invalid and AAI-1 valid only with import", async ({ page }) => {
    const x = await open(page, "syllogisms", "syllogism-builder");
    await fitsAndDescribes(page, x.figure);
    const rules = x.figure.getByTestId("rules");
    await expect(x.status).toHaveAttribute("data-verdict", "valid");
    await expect(x.status).toContainText("Barbara");
    await choose(x.figure, "2", "Figure", "invalid");
    await expect(rules.locator('[data-rule="1"]')).toHaveAttribute("data-kept", "false");
    await expect(x.figure.getByTestId("form")).toHaveAttribute("data-form", "AAA-2");
    await choose(x.figure, "1", "Figure", "valid");
    await choose(x.figure, "I", "Conclusion", "import");
    await expect(rules.locator('[data-rule="5"]')).toHaveAttribute("data-kept", "false");
    await expect(x.status).toContainText("Barbari");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("the Venn diagram test", () => {
  test("draws universals first, and checks the conclusion against the drawing", async ({
    page,
  }) => {
    const x = await open(page, "venn", "venn-tester");
    await fitsAndDescribes(page, x.figure);
    const regions = x.figure.getByTestId("regions");
    await expect(x.status).toHaveAttribute("data-verdict", "step-0");
    await x.press("Draw the next premise", "step-1");
    await expect(regions).toHaveAttribute("data-shaded", "2");
    await x.button("Draw the next premise").click();
    await expect(regions).toHaveAttribute("data-shaded", "4");
    await x.button("Check the conclusion").click();
    await expect(x.status).toHaveAttribute("data-verdict", "valid");
    await choose(x.figure, "Darii", "Syllogism", "step-0");
    await times(x.button("Draw the next premise"), 2);
    await expect(regions.locator('[data-region="7"]')).toHaveAttribute("data-state", "cross");
    await choose(x.figure, "IAI-1", "Syllogism", "step-0");
    await times(x.button("Draw the next premise"), 2);
    await x.button("Check the conclusion").click();
    await expect(x.status).toHaveAttribute("data-verdict", "on-line");
    await choose(x.figure, "AAA-2", "Syllogism", "step-0");
    await times(x.button("Draw the next premise"), 2);
    await x.button("Check the conclusion").click();
    await expect(x.status).toHaveAttribute("data-verdict", "open");
    await fitsAndDescribes(page, x.figure);
  });
});
