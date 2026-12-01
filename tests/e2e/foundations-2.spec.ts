import { expect, test, type Locator, type Page } from "@playwright/test";
import { fitsAndDescribes, openViz } from "./viz-helpers";

/**
 * Every visualisation in Foundations 2, at each size: it fits the screen, it
 * describes itself in words, its controls are big enough to tap, and using it
 * shows what the lesson says it shows.
 */
const open = (page: Page, lesson: string, kind: string) => openViz(page, `f2.${lesson}`, kind);

const choose = (figure: Locator, group: string, option: string) =>
  figure.getByRole("group", { name: group }).getByRole("button", { name: option, exact: true });

/** Sorts every card into its bin, the first one wrongly, checks, then puts it right. */
async function sortAll(page: Page, lesson: string, kind: string, cards: Array<[string, string]>) {
  const x = await open(page, lesson, kind);
  await fitsAndDescribes(page, x.figure);
  const pick = (text: string, bin: string) =>
    x.figure
      .getByRole("group", { name: `Sort: ${text}` })
      .getByRole("button", { name: bin, exact: true });
  const wrong = cards.find(([, bin]) => bin !== cards[0][1])![1];
  await expect(async () => {
    await pick(cards[0][0], wrong).click();
    await expect(pick(cards[0][0], wrong)).toHaveAttribute("aria-pressed", "true", {
      timeout: 500,
    });
  }).toPass();
  for (const [text, bin] of cards.slice(1)) await pick(text, bin).click();
  await x.button("Check").click();
  await expect(x.status).toHaveAttribute("data-verdict", "some-wrong");
  await pick(cards[0][0], cards[0][1]).click();
  await x.button("Check").click();
  await expect(x.status).toHaveAttribute("data-verdict", "all-right");
  await fitsAndDescribes(page, x.figure);
}

test.describe("law tester", () => {
  test("finds subtraction is not commutative, and addition passes both laws", async ({ page }) => {
    const x = await open(page, "laws", "law-tester");
    await fitsAndDescribes(page, x.figure);
    // 7 − 3 against 3 − 7.
    await expect(x.status).toHaveAttribute("data-verdict", "different");
    await expect(x.status).toContainText("3 − 7 is no whole number");
    await expect(async () => {
      await choose(x.figure, "Operation", "+").click();
      await expect(x.status).toHaveAttribute("data-verdict", "same", { timeout: 500 });
    }).toPass();
    await choose(x.figure, "Law", "Move the brackets").click();
    await expect(x.status).toHaveAttribute("data-verdict", "same");
    await expect(x.figure.getByTestId("sides")).toContainText("(7 + 3) + 2 = 12");
    await choose(x.figure, "Operation", "÷").click();
    // (7 ÷ 3) ÷ 2 leaves a remainder at the first step.
    await expect(x.status).toHaveAttribute("data-verdict", "different");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("area splitter", () => {
  test("counts the same squares whole and in two parts", async ({ page }) => {
    const x = await open(page, "distributive", "area-splitter");
    await fitsAndDescribes(page, x.figure);
    await expect(x.status).toContainText("3 × (4 + 2) = 3 × 6 = 18");
    await expect(x.status).toContainText("3 × 4 + 3 × 2 = 12 + 6 = 18");
    await expect(x.figure.locator('[data-part="b"]')).toHaveCount(12);
    await expect(x.figure.locator('[data-part="c"]')).toHaveCount(6);
    await x.press("Join the parts", "whole");
    await expect(x.figure.getByTestId("area")).toHaveAttribute("data-split", "false");
    await x.figure.getByRole("button", { name: "More: c" }).click();
    await expect(x.status).toContainText("3 × (4 + 3) = 3 × 7 = 21");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("soundness sorter", () => {
  test("marks a wrong sort, then accepts the right one", async ({ page }) => {
    await sortAll(page, "soundness", "soundness-sorter", [
      ["Every multiple of 4 is even. 12 is a multiple of 4. So 12 is even.", "Sound"],
      ["Every bird can fly. A penguin is a bird. So a penguin can fly.", "Valid but unsound"],
      ["Some birds cannot fly. A penguin is a bird. So a penguin cannot fly.", "Invalid"],
      ["All prime numbers are odd. 2 is a prime number. So 2 is odd.", "Valid but unsound"],
      ["Delhi is in India. Mumbai is in India. So Delhi is north of Mumbai.", "Invalid"],
      ["Every whole number times 1 is itself. 9 is a whole number. So 9 × 1 = 9.", "Sound"],
      [
        "Every even number is a multiple of 4. 6 is even. So 6 is a multiple of 4.",
        "Valid but unsound",
      ],
    ]);
  });
});

test.describe("undo machine", () => {
  test("finds one answer, then none, then every one when dividing by zero", async ({ page }) => {
    const x = await open(page, "zero-one", "undo-machine");
    await fitsAndDescribes(page, x.figure);
    await expect(x.status).toHaveAttribute("data-verdict", "one");
    await expect(x.status).toContainText("12 ÷ 3 = 4");
    await expect(x.figure.locator('[data-works="true"]')).toHaveCount(1);
    const fewer = x.figure.getByRole("button", { name: "Less: b" });
    for (let i = 0; i < 3; i++) await fewer.click();
    await expect(x.status).toHaveAttribute("data-verdict", "none");
    await expect(x.figure.locator('[data-works="true"]')).toHaveCount(0);
    const less = x.figure.getByRole("button", { name: "Less: a" });
    for (let i = 0; i < 12; i++) await less.click();
    await expect(x.status).toHaveAttribute("data-verdict", "every");
    await expect(x.figure.locator('[data-works="true"]')).toHaveCount(13);
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("conditional table", () => {
  test("breaks the promise in one case only, and the contrapositive agrees", async ({ page }) => {
    const x = await open(page, "conditionals", "conditional-table");
    await fitsAndDescribes(page, x.figure);
    // Rain, and no cancellation.
    await expect(x.status).toHaveAttribute("data-verdict", "broken");
    const statement = (key: string) => x.figure.locator(`[data-statement="${key}"]`);
    await expect(statement("conditional")).toHaveAttribute("data-true", "false");
    await expect(statement("contrapositive")).toHaveAttribute("data-true", "false");
    await expect(statement("converse")).toHaveAttribute("data-true", "true");
    await x.press("Q: the match is cancelled false", "kept");
    await expect(statement("conditional")).toHaveAttribute("data-true", "true");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("order stepper", () => {
  test("multiplies before adding, and goes left to right within a rank", async ({ page }) => {
    const x = await open(page, "order", "order-stepper");
    await fitsAndDescribes(page, x.figure);
    await x.press("Next step", "working");
    await expect(x.status).toContainText("3 × 4 = 12");
    await x.button("Next step").click();
    await expect(x.status).toHaveAttribute("data-verdict", "done");
    await expect(x.status).toContainText("2 + 3 × 4 = 14");
    await choose(x.figure, "Expression", "8 ÷ 2 × 4").click();
    await x.press("Next step", "working");
    await expect(x.status).toContainText("8 ÷ 2 = 4");
    await x.button("Next step").click();
    await expect(x.status).toContainText("8 ÷ 2 × 4 = 16");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("power ladder", () => {
  test("climbs by multiplying, and steps down to a power of zero that is 1", async ({ page }) => {
    const x = await open(page, "powers", "power-ladder");
    await fitsAndDescribes(page, x.figure);
    await expect(x.status).toContainText("2 × 2 × 2 = 8");
    await x.press("Up: × 2", "rung-4");
    await expect(x.status).toContainText("= 16");
    for (let i = 4; i > 0; i--) await x.button("Down: ÷ 2").click();
    await expect(x.status).toHaveAttribute("data-verdict", "rung-0");
    await expect(x.status).toContainText("2 ÷ 2 = 1");
    await expect(x.button("Down: ÷ 2")).toBeDisabled();
    await choose(x.figure, "Base", "10").click();
    await expect(x.figure.locator('[data-rung="3"]')).toContainText("1,000");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("world grid with conditionals", () => {
  test("finds the counterexample to affirming the consequent", async ({ page }) => {
    const x = await open(page, "deduction", "world-grid");
    await fitsAndDescribes(page, x.figure);
    await x.press("Open every world", "valid");
    await choose(x.figure, "Argument", "Affirming the consequent").click();
    await expect(x.status).toHaveAttribute("data-verdict", "hunting");
    // World 3 is P false, Q true.
    await x.figure.locator('[data-world="2"]').click();
    await expect(x.status).toHaveAttribute("data-verdict", "invalid");
    await choose(x.figure, "Argument", "Denying the consequent").click();
    await x.button("Open every world").click();
    await expect(x.status).toHaveAttribute("data-verdict", "valid");
  });
});

test.describe("sample drawer", () => {
  test("settles near the truth from anywhere, and stays too high from the top", async ({
    page,
  }) => {
    const x = await open(page, "induction", "sample-drawer");
    await fitsAndDescribes(page, x.figure);
    await x.press("Draw 20", "sampling");
    for (let i = 0; i < 3; i++) await x.button("Draw 20").click();
    const drawn = x.figure.getByTestId("drawn");
    await expect(drawn).toHaveAttribute("data-count", "80");
    // Eighty from a bag with thirty in a hundred blue: between 20% and 40% blue.
    const blue = Number(await drawn.getAttribute("data-blue"));
    expect(blue).toBeGreaterThanOrEqual(16);
    expect(blue).toBeLessThanOrEqual(32);
    await x.button("Look in the bag").click();
    await expect(x.status).toContainText("30 of 100 are blue");
    await choose(x.figure, "Draw from", "Only the top").click();
    await x.button("Draw 20").click();
    await x.button("Draw 5").click();
    await expect(drawn).toHaveAttribute("data-count", "25");
    await expect(drawn).toHaveAttribute("data-blue", "20");
    await expect(x.button("Draw 5")).toBeDisabled();
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("square grower", () => {
  test("adds the next odd number as each border", async ({ page }) => {
    const x = await open(page, "squares", "gnomon-squares");
    await fitsAndDescribes(page, x.figure);
    await expect(x.status).toContainText("4 × 4 = 16 = 1 + 3 + 5 + 7");
    await x.press("Add a border", "side-5");
    await expect(x.status).toContainText("4 + 4 + 1 = 9 counters");
    await expect(x.figure.locator('[data-layer="4"]')).toHaveCount(9);
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("strength sorter", () => {
  test("marks a wrong sort, then accepts the right one", async ({ page }) => {
    await sortAll(page, "strength", "strength-sorter", [
      ["If the shop is open, its lights are on. The shop is open. So its lights are on.", "Valid"],
      [
        "A thousand voters chosen at random all over the city favour the new park by three to one. So most of the city's voters favour it.",
        "Strong",
      ],
      ["My two neighbours both keep cats. So most people in the city keep cats.", "Weak"],
      ["The sun has risen every morning in recorded history. So it will rise tomorrow.", "Strong"],
      [
        "Every square of an even number is even. 36 is the square of 6, which is even. So 36 is even.",
        "Valid",
      ],
      ["My team won both times I wore my blue shirt. So they will win whenever I wear it.", "Weak"],
    ]);
  });
});

test.describe("explanation board", () => {
  test("shows the power cut explains everything with the least assumed", async ({ page }) => {
    const x = await open(page, "best-explanation", "explanation-board");
    await fitsAndDescribes(page, x.figure);
    await expect(x.figure.locator('[data-explained="true"]')).toHaveCount(1);
    await expect(async () => {
      await choose(x.figure, "Explanation", "A fuse in the house went").click();
      await expect(x.figure.locator('[data-explained="true"]')).toHaveCount(3, { timeout: 500 });
    }).toPass();
    await choose(x.figure, "Explanation", "Everything failed at once").click();
    await expect(x.figure.locator('[data-explained="true"]')).toHaveCount(5);
    await expect(x.status).toContainText("piling up coincidences");
    await choose(x.figure, "Explanation", "A power cut in the area").click();
    await expect(x.status).toHaveAttribute("data-verdict", "best");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("analogy weigher", () => {
  test("marks a wrong sort, then accepts the right one", async ({ page }) => {
    await sortAll(page, "analogy", "analogy-sorter", [
      ["Mouse livers and human livers both clear medicines from the blood.", "Strengthens"],
      ["Mice and people both have two eyes.", "Irrelevant"],
      ["A mouse clears this kind of medicine much faster than a person does.", "Weakens"],
      ["Mouse and human liver cells react in the same way to many known poisons.", "Strengthens"],
      ["The mice were tested in a laboratory in Pune.", "Irrelevant"],
      ["Mice live for about two years; people live for decades.", "Weakens"],
    ]);
  });
});
