import { expect, test, type Locator, type Page } from "@playwright/test";
import { fitsAndDescribes, openViz, sortCards } from "./viz-helpers";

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

test.describe("ambiguity sorter", () => {
  test("marks a wrong sort, then accepts the right one", async ({ page }) => {
    await sortCards(page, "f4.ambiguity", "ambiguity-sorter", [
      ["I'll meet you at the bank.", "Ambiguous"],
      ["Bring a large bag on the trip.", "Vague"],
      ["I saw the man with the telescope.", "Ambiguous"],
      ["The hall was crowded.", "Vague"],
      ["Every pupil read a book.", "Ambiguous"],
      ["Arun is old enough to know better.", "Vague"],
    ]);
  });
});

test.describe("use and mention sorter", () => {
  test("marks a wrong sort, then accepts the right one", async ({ page }) => {
    await sortCards(page, "f4.use-mention", "use-mention-sorter", [
      ["Chennai is on the coast.", "About the thing"],
      ['"Chennai" has seven letters.', "About the word"],
      ["Twelve has six factors.", "About the thing"],
      ['"12" has two digits.', "About the word"],
      ['"Twelve" rhymes with "delve".', "About the word"],
      ["Twelve is more than seven.", "About the thing"],
    ]);
  });
});

test.describe("charity sorter", () => {
  test("marks a wrong sort, then accepts the right one", async ({ page }) => {
    await sortCards(page, "f4.charity", "charity-sorter", [
      [
        'Said: "Two minuses make a plus." Read as: subtracting a negative number is the same as adding its opposite.',
        "Charitable",
      ],
      [
        'Said: "Two minuses make a plus." Read as: adding two negative numbers always gives a positive number.',
        "Uncharitable",
      ],
      [
        `Said: "Nobody goes to that café any more, it's too crowded." Read as: the speaker's friends have stopped going because it is always full.`,
        "Charitable",
      ],
      [
        `Said: "Nobody goes to that café any more, it's too crowded." Read as: the café is empty and full at the same time.`,
        "Uncharitable",
      ],
      [
        `Said: "You can't trust the weather forecast." Read as: every forecast ever made has been wrong.`,
        "Uncharitable",
      ],
      [
        `Said: "You can't trust the weather forecast." Read as: forecasts are wrong often enough that you should not rely on one when it matters.`,
        "Charitable",
      ],
    ]);
  });
});

test.describe("gap filler", () => {
  test("marks a wrong sort, then accepts the right one", async ({ page }) => {
    await sortCards(page, "f4.hidden-premises", "gap-filler", [
      [
        "Meera is a vegetarian, so she won't want the fish curry. Hidden premise: vegetarians do not eat fish.",
        "Fills the gap",
      ],
      [
        "Meera is a vegetarian, so she won't want the fish curry. Hidden premise: nobody eats fish curry.",
        "Too strong",
      ],
      [
        "Meera is a vegetarian, so she won't want the fish curry. Hidden premise: some vegetarians avoid fish.",
        "Leaves a gap",
      ],
      [
        "The number is a multiple of 6, so it is even. Hidden premise: every multiple of 6 is a multiple of 2.",
        "Fills the gap",
      ],
      [
        "The number is a multiple of 6, so it is even. Hidden premise: every whole number is even.",
        "Too strong",
      ],
      [
        "The number is a multiple of 6, so it is even. Hidden premise: some multiples of 6 are even.",
        "Leaves a gap",
      ],
    ]);
  });
});

test.describe("support map", () => {
  test("keeps convergent reasons apart and brings linked ones down together", async ({ page }) => {
    const x = await open(page, "argument-mapping", "support-map");
    await fitsAndDescribes(page, x.figure);
    const claim = (n: number) => x.figure.locator(`[data-claim="${n}"]`);
    await expect(x.status).toHaveAttribute("data-verdict", "supported");
    await expect(claim(3)).toContainText("From 1 and 2, linked");
    await expect(claim(5)).toContainText("From 3; from 4: convergent");
    await x.press("Withdraw premise 2", "weakened");
    await expect(claim(3)).toHaveAttribute("data-stands", "false");
    await expect(claim(3)).toContainText("Falls");
    await expect(claim(5)).toHaveAttribute("data-stands", "true");
    await expect(x.status).toContainText("on 1 of its 2 reasons");
    await x.button("Withdraw premise 4").click();
    await expect(x.status).toHaveAttribute("data-verdict", "unsupported");
    await expect(claim(5)).toHaveAttribute("data-stands", "false");
    await choose(x.figure, "Proof by cases", "Argument", "supported");
    await x.button("Withdraw premise 5").click();
    await expect(x.status).toHaveAttribute("data-verdict", "unsupported");
    await expect(x.status).toContainText("its premises are linked");
    await expect(claim(6)).toHaveAttribute("data-stands", "false");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("reconstruction sorter", () => {
  test("marks a wrong sort, then accepts the right one", async ({ page }) => {
    await sortCards(page, "f4.reconstruction", "reconstruction-sorter", [
      [
        "The council plans to cut down six of the banyan trees on Station Road to widen it.",
        "Set aside",
      ],
      ["A wider road brings more cars, not shorter journeys.", "Premise"],
      ["So widening Station Road will not ease the traffic.", "Intermediate conclusion"],
      ["The trees shade the only route most children walk to school.", "Premise"],
      ["Who could look at those trees and not love them?", "Set aside"],
      ["The council should keep the trees.", "Main conclusion"],
    ]);
  });
});

test.describe("source tracer", () => {
  test("counts copies of one source as one, and lets them fall together", async ({ page }) => {
    const x = await open(page, "evidence", "source-tracer");
    await fitsAndDescribes(page, x.figure);
    const report = (id: string) => x.figure.locator(`[data-report="${id}"]`);
    await expect(x.status).toHaveAttribute("data-verdict", "one-source");
    await expect(x.figure.locator("[data-report]")).toHaveCount(5);
    await expect(x.status).toContainText("5 reports");
    await expect(report("courier")).toContainText(
      "The Daily Courier, from a news agency, from one unnamed person close to the team",
    );
    await x.press("One unnamed person close to the team", "all-fall");
    await expect(x.figure.locator('[data-stands="false"]')).toHaveCount(5);
    await choose(x.figure, "The flood", "Story", "independent");
    await expect(x.status).toContainText("4 reports, from 3 independent sources");
    await x.figure
      .getByRole("group", { name: "Rule out" })
      .getByRole("button", { name: "A news agency", exact: true })
      .click();
    await expect(x.status).toHaveAttribute("data-verdict", "some-stand");
    await expect(x.status).toContainText(
      "2 of 4 reports fall; 2 reports still stand, on 2 independent sources",
    );
    await expect(report("radio")).toHaveAttribute("data-stands", "true");
    await expect(report("times")).toHaveAttribute("data-stands", "false");
    await fitsAndDescribes(page, x.figure);
  });
});
