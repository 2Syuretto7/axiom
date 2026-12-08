import { expect, test, type Locator, type Page } from "@playwright/test";
import { fitsAndDescribes, openViz } from "./viz-helpers";

/**
 * Every visualisation in Foundations 10, at each size: it fits the screen, it
 * describes itself in words, its controls are big enough to tap, and using it
 * shows what the lesson says it shows.
 */
const open = (page: Page, lesson: string, kind: string) => openViz(page, `f10.${lesson}`, kind);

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

test.describe("is it a function?", () => {
  test("is a function exactly when every input has one output, and names the input that fails", async ({
    page,
  }) => {
    const x = await open(page, "functions", "function-checker");
    await fitsAndDescribes(page, x.figure);
    const grid = x.figure.getByTestId("grid");
    await expect(x.status).toHaveAttribute("data-verdict", "function");
    await expect(x.figure.getByTestId("pairs")).toHaveAttribute("data-count", "4");
    await x.press("(2, r) in the set: no", "many");
    await expect(grid.locator('[data-input="2"]')).toHaveAttribute("data-outputs", "2");
    await expect(x.status).toContainText("2 has more than one output");
    await x.press("(2, q) in the set: yes", "function");
    await expect(x.status).toContainText("f(2) = r");
    await x.press("A gap", "missing");
    await expect(grid.locator('[data-input="3"]')).toHaveAttribute("data-outputs", "0");
    await expect(x.status).toContainText("3 has no output");
    await x.press("Constant", "function");
    await expect(x.status).toContainText("f(1) = q, f(2) = q, f(3) = q, f(4) = q");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("finding the range", () => {
  test("marks the outputs on the codomain, and the range changes with the domain", async ({
    page,
  }) => {
    const x = await open(page, "domain-range", "range-finder");
    await fitsAndDescribes(page, x.figure);
    const strip = x.figure.getByTestId("strip");
    await expect(x.status).toHaveAttribute("data-verdict", "square");
    await expect(strip).toHaveAttribute("data-range", "0,1,4,9");
    await choose(x.figure, "2x", "Rule", "double");
    await expect(strip).toHaveAttribute("data-range", "-6,-4,-2,0,2,4,6");
    await choose(x.figure, "0 to 3", "Domain", "double");
    await expect(strip).toHaveAttribute("data-range", "0,2,4,6");
    await choose(x.figure, "x² − 4", "Rule", "square-less");
    await expect(strip).toHaveAttribute("data-range", "-4,-3,0,5");
    await expect(strip.locator('[data-n="5"]')).toHaveAttribute("data-hit", "true");
    await expect(strip.locator('[data-n="-1"]')).toHaveAttribute("data-hit", "false");
    await expect(x.status).toContainText("4 values from 4 inputs");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("inputs that share an output", () => {
  test("finds the inputs that collide, and loses them on a smaller domain", async ({ page }) => {
    const x = await open(page, "injective", "collision-finder");
    await fitsAndDescribes(page, x.figure);
    const outputs = x.figure.getByTestId("outputs");
    await expect(x.status).toHaveAttribute("data-verdict", "shared");
    await expect(outputs).toHaveAttribute("data-shared", "3");
    await expect(outputs.locator('[data-output="4"]')).toHaveAttribute("data-inputs", "-2,2");
    await expect(x.status).toContainText("f(−1) = f(1) = 1");
    await choose(x.figure, "0 to 3", "Domain", "injective");
    await expect(outputs).toHaveAttribute("data-shared", "0");
    await expect(outputs).toHaveAttribute("data-count", "4");
    await choose(x.figure, "|x − 1|", "Rule", "shared");
    await expect(outputs.locator('[data-output="1"]')).toHaveAttribute("data-inputs", "0,2");
    await choose(x.figure, "x³", "Rule", "injective");
    await choose(x.figure, "−3 to 3", "Domain", "injective");
    await expect(outputs).toHaveAttribute("data-count", "7");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("hitting every target", () => {
  test("is surjective when no target is missed, which fewer inputs than targets never manage", async ({
    page,
  }) => {
    const x = await open(page, "surjective", "target-hitter");
    await fitsAndDescribes(page, x.figure);
    const targets = x.figure.getByTestId("targets");
    await expect(x.status).toHaveAttribute("data-verdict", "onto");
    await expect(targets.locator('[data-target="a"]')).toHaveAttribute("data-hits", "2");
    await choose(x.figure, "a", "Output of 4", "missed");
    await expect(targets).toHaveAttribute("data-missed", "c");
    await x.button("More: targets").click();
    await expect(targets).toHaveAttribute("data-missed", "c,d");
    await x.button("Less: inputs").click();
    await expect(x.status).toContainText("some target is always missed");
    await x.button("More: inputs").click();
    await expect(targets).toHaveAttribute("data-missed", "c");
    await choose(x.figure, "c", "Output of 3", "onto");
    await expect(targets).toHaveAttribute("data-missed", "");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("shuffling the remainders", () => {
  test("is a bijection when a and n share no factor, and otherwise neither half", async ({
    page,
  }) => {
    const x = await open(page, "bijective", "mod-shuffle");
    await fitsAndDescribes(page, x.figure);
    const remainders = x.figure.getByTestId("remainders");
    await expect(x.status).toHaveAttribute("data-verdict", "bijection");
    await expect(remainders).toHaveAttribute("data-unreached", "0");
    await x.press("More: a", "neither");
    await expect(remainders).toHaveAttribute("data-outputs", "1,5,9,3,7,1,5,9,3,7");
    await expect(remainders).toHaveAttribute("data-unreached", "5");
    await expect(x.status).toContainText("f(0) = f(5) = 1");
    await expect(x.status).toContainText("share the factor 2");
    await x.press("Less: n", "bijection");
    await expect(remainders.locator("li")).toHaveCount(9);
    await x.press("Less: a", "neither");
    await expect(remainders).toHaveAttribute("data-unreached", "6");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("both orders", () => {
  test("runs an input through f then g and g then f, and finds where they agree", async ({
    page,
  }) => {
    const x = await open(page, "composition", "composition-chain");
    await fitsAndDescribes(page, x.figure);
    const chains = x.figure.getByTestId("chains");
    await expect(x.status).toHaveAttribute("data-verdict", "differ");
    await expect(chains).toHaveAttribute("data-gf", "9");
    await expect(chains).toHaveAttribute("data-fg", "5");
    await choose(x.figure, "x − 3", "g is", "always");
    await expect(chains).toHaveAttribute("data-agree", "11");
    await choose(x.figure, "x²", "g is", "differ");
    await x.button("Less: input").click();
    await x.button("Less: input").click();
    await expect(x.status).toHaveAttribute("data-verdict", "here");
    await expect(chains).toHaveAttribute("data-gf", "1");
    await expect(chains).toHaveAttribute("data-agree", "1");
    await expect(x.status).toContainText("order matters");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("turning the arrows round", () => {
  test("gives the inverse of a bijection, and shows why the others have none", async ({ page }) => {
    const x = await open(page, "inverses", "arrow-reverser");
    await fitsAndDescribes(page, x.figure);
    const arrows = x.figure.getByTestId("arrows");
    await expect(x.status).toHaveAttribute("data-verdict", "forward");
    await choose(x.figure, "Turned round", "Arrows", "inverse");
    await expect(arrows).toHaveAttribute("data-reversible", "true");
    await expect(arrows.locator('[data-output="a"]')).toHaveAttribute("data-back", "2");
    await expect(x.status).toContainText("f⁻¹(a) = 2");
    await choose(x.figure, "Not injective", "Function", "no-inverse");
    await expect(arrows.locator('[data-output="a"]')).toHaveAttribute("data-back", "1,3");
    await expect(x.status).toContainText("a has arrows back to 1 and 3");
    await choose(x.figure, "Not surjective", "Function", "no-inverse");
    await expect(arrows.locator('[data-output="c"]')).toHaveAttribute("data-back", "");
    await expect(x.status).toContainText("c has no arrow back");
    await choose(x.figure, "As f", "Arrows", "forward");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("images and preimages", () => {
  test("finds the image of some inputs and the preimage of some outputs, empty or not", async ({
    page,
  }) => {
    const x = await open(page, "images", "image-finder");
    await fitsAndDescribes(page, x.figure);
    const result = x.figure.getByTestId("result");
    await expect(x.status).toHaveAttribute("data-verdict", "image");
    await expect(result).toHaveAttribute("data-set", "1,4");
    await expect(x.status).toContainText("fewer members than S");
    await choose(x.figure, "Preimage of T", "Show", "preimage");
    await expect(result).toHaveAttribute("data-set", "-2,2");
    await x.press("4 in T: yes", "empty");
    await expect(x.status).toContainText("The preimage exists all the same");
    await x.press("9 in T: no", "preimage");
    await expect(result).toHaveAttribute("data-set", "-3,3");
    await choose(x.figure, "Image of S", "Show", "image");
    await x.button("−3 in S: no").click();
    await expect(result).toHaveAttribute("data-set", "1,4,9");
    await expect(x.figure.getByTestId("outputs").locator('[data-y="9"]')).toHaveAttribute(
      "data-on",
      "true",
    );
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("counting divisors with a grid", () => {
  test("puts one divisor in each cell, and agrees with trying every number", async ({ page }) => {
    const x = await open(page, "finite", "divisor-grid");
    await fitsAndDescribes(page, x.figure);
    const grid = x.figure.getByTestId("grid");
    const trial = x.figure.getByTestId("trial");
    await expect(x.status).toHaveAttribute("data-verdict", "grid");
    await expect(grid).toHaveAttribute("data-cells", "6");
    await expect(trial).toHaveAttribute("data-count", "6");
    await x.press("Less: powers of 3", "one-prime");
    await expect(grid).toHaveAttribute("data-cells", "3");
    await x.button("More: powers of 3").click();
    await x.button("More: powers of 3").click();
    await x.button("More: powers of 2").click();
    await expect(x.status).toHaveAttribute("data-verdict", "grid");
    await expect(grid).toHaveAttribute("data-cells", "12");
    await expect(trial).toHaveAttribute("data-count", "12");
    await expect(grid.locator('[data-row="3"][data-col="2"]')).toHaveText("72");
    await expect(x.status).toContainText("72 = 2³ × 3² has 12 divisors");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("listing a grid by diagonals", () => {
  test("gives every pair a place, and skips fractions not in lowest terms", async ({ page }) => {
    const x = await open(page, "countable", "zigzag-lister");
    await fitsAndDescribes(page, x.figure);
    const grid = x.figure.getByTestId("grid");
    await expect(x.status).toHaveAttribute("data-verdict", "pairs");
    await expect(grid).toHaveAttribute("data-last", "(1, 2)");
    await expect(grid.locator('[data-cell="(1, 2)"]')).toHaveAttribute("data-position", "8");
    await choose(x.figure, "Fractions p/q", "Grid of", "fractions");
    await expect(grid).toHaveAttribute("data-last", "3/2");
    await expect(grid.locator('[data-cell="2/2"]')).toHaveAttribute("data-position", "");
    await expect(x.status).toContainText("Skipped so far: 2/2");
    await x.button("More: listed").click();
    await expect(grid).toHaveAttribute("data-last", "4/1");
    await choose(x.figure, "Pairs (a, b)", "Grid of", "pairs");
    await expect(grid).toHaveAttribute("data-last", "(2, 1)");
    await expect(grid).toHaveAttribute("data-listed", "9");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("the sequence the list leaves out", () => {
  test("flips the diagonal, and finds a new sequence each time it joins the list", async ({
    page,
  }) => {
    const x = await open(page, "diagonal", "diagonal-adder");
    await fitsAndDescribes(page, x.figure);
    const sequences = x.figure.getByTestId("sequences");
    await expect(x.status).toHaveAttribute("data-verdict", "start");
    await expect(sequences).toHaveAttribute("data-d", "00000000");
    await x.press("Put d at the top", "added");
    await expect(sequences.locator('[data-row="1"]')).toHaveAttribute("data-digits", "00000000");
    await expect(sequences).toHaveAttribute("data-d", "10111111");
    await expect(sequences).toHaveAttribute("data-added", "1");
    await x.press("Start again", "start");
    await choose(x.figure, "n + k odd", "Rule for the list", "start");
    await expect(sequences).toHaveAttribute("data-d", "11111111");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("the number the list leaves out", () => {
  test("builds y from 4s and 5s, and follows a changed digit", async ({ page }) => {
    const x = await open(page, "reals", "decimal-diagonal");
    await fitsAndDescribes(page, x.figure);
    const decimals = x.figure.getByTestId("decimals");
    await expect(x.status).toHaveAttribute("data-verdict", "fractions");
    await expect(decimals).toHaveAttribute("data-y", "545455");
    await choose(x.figure, "All fives", "List", "fives");
    await expect(decimals).toHaveAttribute("data-y", "444444");
    await x.press("Digit 1 of x1: 5", "edited");
    await expect(decimals).toHaveAttribute("data-y", "544444");
    await expect(x.status).toContainText("4 at place 2, 3, 4, 5 and 6");
    await choose(x.figure, "Square roots", "List", "roots");
    await expect(decimals).toHaveAttribute("data-y", "555545");
    await fitsAndDescribes(page, x.figure);
  });
});
