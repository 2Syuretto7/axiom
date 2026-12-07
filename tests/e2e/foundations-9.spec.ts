import { expect, test, type Locator, type Page } from "@playwright/test";
import { fitsAndDescribes, openViz } from "./viz-helpers";

/**
 * Every visualisation in Foundations 9, at each size: it fits the screen, it
 * describes itself in words, its controls are big enough to tap, and using it
 * shows what the lesson says it shows.
 */
const open = (page: Page, lesson: string, kind: string) => openViz(page, `f9.${lesson}`, kind);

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

test.describe("from a rule to a list", () => {
  test("lists the members a property picks out, and gives the empty set when none pass", async ({
    page,
  }) => {
    const x = await open(page, "sets", "set-builder");
    await fitsAndDescribes(page, x.figure);
    const numbers = x.figure.getByTestId("numbers");
    const roster = x.figure.getByTestId("roster");
    await expect(x.status).toHaveAttribute("data-verdict", "listed");
    await expect(numbers).toHaveAttribute("data-size", "4");
    await expect(roster).toHaveText("{2, 3, 5, 7}");
    await choose(x.figure, "Divides 24", "Property", "listed");
    await choose(x.figure, "30", "Up to", "listed");
    await expect(numbers).toHaveAttribute("data-size", "8");
    await expect(numbers.locator('[data-n="24"]')).toHaveAttribute("data-member", "true");
    await expect(numbers.locator('[data-n="16"]')).toHaveAttribute("data-member", "false");
    await choose(x.figure, "Below 0", "Property", "empty");
    await expect(roster).toHaveText("∅");
    await expect(x.status).toContainText("0 members");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("checking a subset", () => {
  test("ticks every member of a subset, and stops at the first missing one", async ({ page }) => {
    const x = await open(page, "subsets", "subset-checker");
    await fitsAndDescribes(page, x.figure);
    const checked = x.figure.getByTestId("checked");
    await expect(x.status).toHaveAttribute("data-verdict", "subset");
    await expect(checked.locator('[data-inside="false"]')).toHaveCount(0);
    await choose(x.figure, "Second in first", "Check", "not-subset");
    await expect(checked).toHaveAttribute("data-witness", "2");
    await expect(checked.locator('[data-inside="false"]')).toHaveCount(1);
    await choose(x.figure, "Empty set, primes", "Sets", "not-subset");
    await choose(x.figure, "First in second", "Check", "empty");
    await expect(x.status).toContainText("is a subset");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("union, intersection, difference and complement", () => {
  test("keeps the numbers each operation names, and shows De Morgan's law", async ({ page }) => {
    const x = await open(page, "operations", "set-operations");
    await fitsAndDescribes(page, x.figure);
    const universe = x.figure.getByTestId("universe");
    await expect(x.status).toHaveAttribute("data-verdict", "union");
    await expect(universe).toHaveAttribute("data-result", "2,3,4,6,8,9,10,12");
    await choose(x.figure, "A ∩ B", "Operation", "intersection");
    await expect(universe).toHaveAttribute("data-result", "6,12");
    await choose(x.figure, "Primes", "B is", "intersection");
    await expect(universe).toHaveAttribute("data-result", "2");
    await choose(x.figure, "(A ∪ B)ᶜ", "Operation", "not-union");
    const neither = await universe.getAttribute("data-result");
    await expect(x.status).toContainText("De Morgan");
    await choose(x.figure, "Aᶜ ∩ Bᶜ", "Operation", "both-not");
    await expect(universe).toHaveAttribute("data-result", neither!);
    await expect(universe).toHaveAttribute("data-result", "1,9");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("shading a formula", () => {
  test("shades the regions a formula names, and finds two formulas for one set", async ({
    page,
  }) => {
    const x = await open(page, "venn-sets", "venn-shader");
    await fitsAndDescribes(page, x.figure);
    const regions = x.figure.getByTestId("regions");
    await expect(x.status).toHaveAttribute("data-verdict", "union");
    await expect(regions).toHaveAttribute("data-shaded", "6");
    await choose(x.figure, "A ∩ B ∩ C", "Formula", "all-three");
    await expect(regions).toHaveAttribute("data-shaded", "1");
    await expect(regions.locator('[data-region="7"]')).toHaveAttribute("data-state", "shaded");
    await choose(x.figure, "A ∩ (B ∪ C)", "Formula", "over-union");
    await expect(regions).toHaveAttribute("data-shaded", "3");
    await expect(x.status).toContainText("(A ∩ B) ∪ (A ∩ C)");
    await expect(x.status).toContainText("the same set");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("every subset, in two columns", () => {
  test("doubles the subsets with each member added", async ({ page }) => {
    const x = await open(page, "power-set", "subset-list");
    await fitsAndDescribes(page, x.figure);
    const subsets = x.figure.getByTestId("subsets");
    await expect(x.status).toHaveAttribute("data-verdict", "doubled");
    await expect(subsets).toHaveAttribute("data-count", "8");
    await expect(subsets).toHaveAttribute("data-without", "4");
    await expect(async () => {
      await x.button("More: members").click();
      await expect(subsets).toHaveAttribute("data-count", "16", { timeout: 500 });
    }).toPass();
    await expect(subsets.locator('[data-column="with"]')).toHaveCount(8);
    for (let i = 0; i < 4; i++) await x.button("Less: members").click();
    await expect(x.status).toHaveAttribute("data-verdict", "empty");
    await expect(subsets).toHaveAttribute("data-count", "1");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("pairs in a grid", () => {
  test("has m × n cells, and marks the pairs that meet a condition", async ({ page }) => {
    const x = await open(page, "products", "pair-grid");
    await fitsAndDescribes(page, x.figure);
    const grid = x.figure.getByTestId("grid");
    await expect(x.status).toHaveAttribute("data-verdict", "all");
    await expect(grid).toHaveAttribute("data-size", "24");
    await expect(x.status).toContainText("4 × 6 = 24");
    await choose(x.figure, "a < b", "Mark", "less");
    await expect(grid).toHaveAttribute("data-count", "14");
    await expect(grid.locator('[data-a="2"][data-b="5"]')).toHaveAttribute("data-mark", "yes");
    await expect(grid.locator('[data-a="5"][data-b="2"]')).toHaveCount(0);
    await x.button("More: members of a").click();
    await x.button("More: members of a").click();
    await expect(grid).toHaveAttribute("data-size", "36");
    await expect(grid).toHaveAttribute("data-count", "15");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("the outsider list", () => {
  test("never matches any member's list, however the lists are changed", async ({ page }) => {
    const x = await open(page, "russell", "diagonal-table");
    await fitsAndDescribes(page, x.figure);
    const outsiders = x.figure.getByTestId("outsiders");
    const row = (m: number) => x.figure.locator(`tr[data-row="${m}"]`);
    // Each cell is named for who is on whose list, and says yes or no.
    const cell = (k: number, m: number) =>
      x.figure.getByRole("button", { name: new RegExp(`^${k} on member ${m}'s list: (yes|no)$`) });
    await expect(x.status).toHaveAttribute("data-verdict", "missed");
    await expect(outsiders).toHaveAttribute("data-list", "1,3");
    // Put member 3 on their own list: they stop being an outsider.
    await expect(async () => {
      await cell(3, 3).click();
      await expect(outsiders).toHaveAttribute("data-list", "1", { timeout: 500 });
    }).toPass();
    // Make member 2's list the outsider list as it now stands: it changes again.
    await expect(cell(2, 2)).toHaveAccessibleName("2 on member 2's list: yes");
    await cell(2, 2).click();
    await cell(1, 2).click();
    await expect(cell(1, 2)).toHaveAccessibleName("1 on member 2's list: yes");
    await expect(row(2)).toHaveAttribute("data-list", "1");
    await expect(outsiders).toHaveAttribute("data-list", "1,2");
    for (const m of [1, 2, 3, 4]) {
      await expect(row(m)).not.toHaveAttribute(
        "data-list",
        (await outsiders.getAttribute("data-list"))!,
      );
    }
    await expect(x.status).toContainText("none of the four lists");
    await fitsAndDescribes(page, x.figure);
  });
});
