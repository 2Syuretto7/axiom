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

test.describe("a relation as a grid", () => {
  test("fills from a rule, turns round to its converse, and toggles pair by pair", async ({
    page,
  }) => {
    const x = await open(page, "relations", "relation-grid");
    await fitsAndDescribes(page, x.figure);
    const pairs = x.figure.getByTestId("pairs");
    const cell = (a: number, b: number) =>
      x.figure.getByRole("button", { name: new RegExp(`^\\(${a}, ${b}\\) in R: (yes|no)$`) });
    await expect(x.status).toHaveAttribute("data-verdict", "relation");
    await expect(pairs).toHaveAttribute("data-count", "8");
    await expect(cell(2, 4)).toHaveAccessibleName("(2, 4) in R: yes");
    await expect(async () => {
      await x.button("a < b").click();
      await expect(pairs).toHaveAttribute("data-count", "6", { timeout: 500 });
    }).toPass();
    await x.button("Converse").click();
    await expect(pairs).toHaveAttribute("data-list", "2-1,3-1,3-2,4-1,4-2,4-3");
    await cell(1, 1).click();
    await expect(cell(1, 1)).toHaveAccessibleName("(1, 1) in R: yes");
    await expect(pairs).toHaveAttribute("data-count", "7");
    await x.press("Empty", "empty");
    await expect(pairs).toHaveAttribute("data-count", "0");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("checking the three properties", () => {
  test("finds each property or a pair that breaks it", async ({ page }) => {
    const x = await open(page, "properties", "property-checker");
    await fitsAndDescribes(page, x.figure);
    const verdicts = x.figure.getByTestId("verdicts");
    const holds = async (r: string, s: string, t: string) => {
      await expect(verdicts).toHaveAttribute("data-reflexive", r);
      await expect(verdicts).toHaveAttribute("data-symmetric", s);
      await expect(verdicts).toHaveAttribute("data-transitive", t);
    };
    await expect(x.status).toHaveAttribute("data-verdict", "equal");
    await holds("true", "true", "true");
    await choose(x.figure, "Differ by at most 1", "Relation", "near");
    await holds("true", "true", "false");
    await choose(x.figure, "a < b", "Relation", "less");
    await holds("false", "false", "true");
    await expect(x.figure.getByTestId("grid").locator('[data-a="2"][data-b="3"]')).toHaveAttribute(
      "data-in",
      "yes",
    );
    await choose(x.figure, "Same parity", "Relation", "parity");
    await holds("true", "true", "true");
    await expect(x.status).toContainText("an equivalence relation");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("sorting into classes", () => {
  test("marks a member's class, and shows overlap when transitivity fails", async ({ page }) => {
    const x = await open(page, "equivalence", "class-finder");
    await fitsAndDescribes(page, x.figure);
    const numbers = x.figure.getByTestId("numbers");
    const classes = x.figure.getByTestId("classes");
    await expect(x.status).toHaveAttribute("data-verdict", "classes");
    await expect(numbers).toHaveAttribute("data-class", "1,4,7,10");
    await expect(classes).toHaveAttribute("data-count", "3");
    await choose(x.figure, "Same parity", "Relation", "classes");
    await expect(numbers).toHaveAttribute("data-class", "2,4,6,8,10,12");
    await expect(classes).toHaveAttribute("data-count", "2");
    await choose(x.figure, "7", "Member", "classes");
    await expect(numbers.locator('[data-n="7"]')).toHaveAttribute("data-in-class", "true");
    await expect(numbers.locator('[data-n="8"]')).toHaveAttribute("data-in-class", "false");
    await choose(x.figure, "Differ by at most 1", "Relation", "overlap");
    await expect(x.status).toContainText("not transitive");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("checking a partition", () => {
  test("names each way a family of blocks can fail to be a partition", async ({ page }) => {
    const x = await open(page, "partitions", "partition-checker");
    await fitsAndDescribes(page, x.figure);
    const members = x.figure.getByTestId("members");
    const blocks = x.figure.getByTestId("blocks");
    await expect(x.status).toHaveAttribute("data-verdict", "partition");
    await expect(blocks).toHaveAttribute("data-count", "3");
    await choose(x.figure, "Up to 4, and from 4", "Blocks", "overlap");
    await expect(members.locator('[data-n="4"]')).toHaveAttribute("data-count", "2");
    await choose(x.figure, "Primes and squares", "Blocks", "missing");
    await expect(members.locator('[data-count="0"]')).not.toHaveCount(0);
    await choose(x.figure, "Everything, and nothing", "Blocks", "empty-block");
    await choose(x.figure, "Each alone", "Blocks", "partition");
    await expect(blocks).toHaveAttribute("data-count", "8");
    await expect(x.status).toContainText("8 pairs");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("the residue classes", () => {
  test("puts every integer in one row, negative numbers included", async ({ page }) => {
    const x = await open(page, "congruence", "residue-rows");
    await fitsAndDescribes(page, x.figure);
    const rows = x.figure.getByTestId("rows");
    const active = rows.locator('li[data-active="true"]');
    await expect(x.status).toHaveAttribute("data-verdict", "class");
    await expect(rows.locator("li")).toHaveCount(3);
    await expect(active).toHaveAttribute("data-r", "1");
    await expect(x.status).toContainText("7 = 2 × 3 + 1");
    await expect(async () => {
      await x.button("More: modulus").click();
      await expect(rows).toHaveAttribute("data-n", "4", { timeout: 500 });
    }).toPass();
    await x.button("More: modulus").click();
    await expect(rows.locator("li")).toHaveCount(5);
    await expect(active).toHaveAttribute("data-r", "2");
    for (let i = 0; i < 9; i++) await x.button("Less: number").click();
    await expect(x.status).toContainText("−2 = −1 × 5 + 3");
    await expect(active).toHaveAttribute("data-r", "3");
    await expect(active).toHaveAttribute("data-members", "-7,-2,3,8,13,18");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("hasse diagrams", () => {
  test("draws only the steps with nothing between, and finds the incomparable pairs", async ({
    page,
  }) => {
    const x = await open(page, "orders", "hasse-diagram");
    await fitsAndDescribes(page, x.figure);
    const hasse = x.figure.getByTestId("hasse");
    await expect(x.status).toHaveAttribute("data-verdict", "partial");
    await expect(hasse).toHaveAttribute("data-lines", "7");
    await expect(hasse).toHaveAttribute("data-incomparable", "3");
    await choose(x.figure, "Subsets of {a, b, c}, by ⊆", "Order", "partial");
    await expect(hasse).toHaveAttribute("data-lines", "12");
    await expect(hasse).toHaveAttribute("data-incomparable", "9");
    await choose(x.figure, "Divisors of 12, by ≤", "Order", "total");
    await expect(hasse).toHaveAttribute("data-lines", "5");
    await expect(hasse).toHaveAttribute("data-incomparable", "0");
    await expect(x.status).toContainText("a total order");
    await fitsAndDescribes(page, x.figure);
  });
});
