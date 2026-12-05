import { expect, test, type Locator, type Page } from "@playwright/test";
import { fitsAndDescribes, openViz, sortCards } from "./viz-helpers";

/**
 * Every visualisation in Foundations 7, at each size: it fits the screen, it
 * describes itself in words, its controls are big enough to tap, and using it
 * shows what the lesson says it shows.
 */
const open = (page: Page, lesson: string, kind: string) => openViz(page, `f7.${lesson}`, kind);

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

const rows = (figure: Locator) => figure.getByTestId("table").locator("tbody tr");

async function times(button: Locator, n: number) {
  for (let i = 0; i < n; i++) await button.click();
}

test.describe("building a table", () => {
  test("adds a column for each part, smallest first, and ends with the whole sentence", async ({
    page,
  }) => {
    const x = await open(page, "truth-tables", "table-builder");
    await fitsAndDescribes(page, x.figure);
    const columns = x.figure.getByTestId("columns");
    await expect(x.status).toHaveAttribute("data-verdict", "start");
    await expect(rows(x.figure)).toHaveCount(8);
    await expect(x.button("Start again")).toBeDisabled();
    await x.press("Next column", "building");
    await expect(columns).toHaveAttribute("data-count", "1");
    await expect(x.status).toContainText("P ∧ Q");
    await times(x.button("Next column"), 2);
    await expect(x.status).toHaveAttribute("data-verdict", "done");
    await expect(x.status).toContainText("true in 7 of 8 rows");
    await expect(x.button("Next column")).toBeDisabled();
    await choose(x.figure, "(P → Q) ↔ (¬Q → ¬P)", "Sentence", "start");
    await expect(rows(x.figure)).toHaveCount(4);
    await times(x.button("Next column"), 5);
    await expect(x.status).toHaveAttribute("data-verdict", "done");
    await expect(x.status).toContainText("a tautology");
    await x.button("Start again").click();
    await expect(columns).toHaveAttribute("data-count", "0");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("testing a promise", () => {
  test("finds the numbers that break a conditional, and none when nothing tests it", async ({
    page,
  }) => {
    const x = await open(page, "conditional", "promise-grid");
    await fitsAndDescribes(page, x.figure);
    const cell = (n: number) => x.figure.getByTestId("grid").locator(`[data-n="${n}"]`);
    await expect(x.status).toHaveAttribute("data-verdict", "kept");
    await expect(x.status).toContainText("7 numbers test the promise");
    await expect(cell(8)).toHaveAttribute("data-mark", "kept");
    await expect(cell(6)).toHaveAttribute("data-mark", "untested");
    await choose(x.figure, "Prime and odd", "Claim", "broken");
    await expect(cell(2)).toHaveAttribute("data-mark", "broken");
    await expect(cell(2)).toHaveAttribute("aria-label", "2: Breaks it");
    await choose(x.figure, "6 and 4", "Claim", "broken");
    await expect(x.figure.getByTestId("grid").locator('[data-mark="broken"]')).toHaveCount(3);
    await choose(x.figure, "Over 30", "Claim", "vacuous");
    await expect(x.figure.getByTestId("grid").locator('[data-mark="untested"]')).toHaveCount(30);
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("both directions", () => {
  test("holds when every number agrees, and names the direction that fails", async ({ page }) => {
    const x = await open(page, "biconditional", "iff-grid");
    await fitsAndDescribes(page, x.figure);
    const marked = (mark: string) => x.figure.getByTestId("grid").locator(`[data-mark="${mark}"]`);
    await expect(x.status).toHaveAttribute("data-verdict", "holds");
    await expect(marked("both")).toHaveCount(5);
    await choose(x.figure, "Even, and 4", "Claim", "one-broken");
    await expect(marked("right")).toHaveCount(0);
    await expect(marked("left")).toHaveCount(8);
    await choose(x.figure, "Prime, and odd", "Claim", "both-broken");
    await expect(x.figure.getByTestId("grid").locator('[data-n="2"]')).toHaveAttribute(
      "data-mark",
      "left",
    );
    await choose(x.figure, "3, and digit sums", "Claim", "holds");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("English into symbols", () => {
  test("marks a wrong sort, then accepts the right one", async ({ page }) => {
    await sortCards(page, "f7.symbolising", "symbol-sorter", [
      ["It rains, but the match is played.", "P ∧ Q"],
      ["The match is played unless it rains.", "P ∨ Q"],
      ["Either it rains or the match is played.", "P ∨ Q"],
      ["If it rains, the match is played.", "P → Q"],
      ["It rains only if the match is played.", "P → Q"],
      ["The match is played if it rains.", "P → Q"],
      ["If it rains, the match is not played.", "¬(P ∧ Q)"],
      ["It is not the case that it rains and the match is played.", "¬(P ∧ Q)"],
    ]);
  });
});

test.describe("three kinds of sentence", () => {
  test("marks a wrong sort, then accepts the right one", async ({ page }) => {
    await sortCards(page, "f7.tautologies", "tautology-sorter", [
      ["P ∨ ¬P", "Tautology"],
      ["P ∧ ¬P", "Contradiction"],
      ["P → Q", "Contingent"],
      ["(P ∧ Q) → P", "Tautology"],
      ["P ↔ ¬P", "Contradiction"],
      ["(P → Q) ∨ (Q → P)", "Tautology"],
      ["(P ∨ Q) → P", "Contingent"],
      ["(P → Q) ∧ (P ∧ ¬Q)", "Contradiction"],
    ]);
  });
});

test.describe("the table test", () => {
  test("finds the counterexample to an invalid argument and none to a valid one", async ({
    page,
  }) => {
    const x = await open(page, "table-test", "validity-table");
    await fitsAndDescribes(page, x.figure);
    const noted = (tone: string) => x.figure.locator(`tbody tr[data-note="${tone}"]`);
    await expect(x.status).toHaveAttribute("data-verdict", "valid");
    await expect(noted("active")).toHaveCount(1);
    await expect(noted("warning")).toHaveCount(0);
    await choose(x.figure, "Affirming the consequent", "Argument", "invalid");
    await expect(noted("warning")).toHaveCount(1);
    await expect(noted("warning")).toHaveAttribute("data-row", "3");
    await expect(rows(x.figure)).toHaveCount(4);
    await expect(async () => {
      await option(x.figure, "Rows", "Premises true").click();
      await expect(rows(x.figure)).toHaveCount(2, { timeout: 500 });
    }).toPass();
    await choose(x.figure, "A chain", "Argument", "valid");
    await choose(x.figure, "Or, so not", "Argument", "invalid");
    await expect(noted("warning")).toHaveAttribute("data-row", "1");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("same in every row", () => {
  test("calls a pair equivalent only when no row tells them apart", async ({ page }) => {
    const x = await open(page, "equivalence", "equivalence-checker");
    await fitsAndDescribes(page, x.figure);
    const differ = x.figure.locator('tbody tr[data-note="warning"]');
    await expect(x.status).toHaveAttribute("data-verdict", "equivalent");
    await expect(differ).toHaveCount(0);
    await choose(x.figure, "Converse", "Pair", "different");
    await expect(differ).toHaveCount(2);
    await choose(x.figure, "Distributive", "Pair", "equivalent");
    await expect(rows(x.figure)).toHaveCount(8);
    await choose(x.figure, "Not both", "Pair", "different");
    await expect(differ).toHaveCount(2);
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("pushing a negation in", () => {
  test("rewrites one law at a time until every negation sits on a letter", async ({ page }) => {
    const x = await open(page, "negation", "negation-pusher");
    await fitsAndDescribes(page, x.figure);
    const lines = x.figure.getByTestId("lines").locator("li");
    await expect(x.status).toHaveAttribute("data-verdict", "start");
    await x.press("Next step", "done");
    await expect(lines).toHaveCount(2);
    await expect(lines.last()).toContainText("(P ∧ Q) ∧ ¬R");
    await choose(x.figure, "An or of an and", "Sentence", "start");
    await expect(lines).toHaveCount(1);
    await x.button("Next step").click();
    await expect(x.status).toHaveAttribute("data-verdict", "step");
    await expect(x.status).toContainText("De Morgan");
    await times(x.button("Next step"), 2);
    await expect(x.status).toHaveAttribute("data-verdict", "done");
    await expect(lines.last()).toContainText("¬P ∧ (¬Q ∨ R)");
    await expect(x.button("Next step")).toBeDisabled();
    await x.button("Start again").click();
    await expect(x.status).toHaveAttribute("data-verdict", "start");
    await fitsAndDescribes(page, x.figure);
  });
});
