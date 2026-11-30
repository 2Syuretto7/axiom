import { expect, test, type Locator, type Page } from "@playwright/test";

/**
 * Every visualisation in Foundations 1, at each size: it fits the screen, it
 * describes itself in words, its controls are big enough to tap, and using it
 * shows what the lesson says it shows. The matching explorer has its own
 * spec (viz.spec.ts).
 */

async function open(page: Page, lesson: string, kind: string) {
  await page.goto(`/lessons/f1.${lesson}`);
  const figure = page.locator(`figure[data-viz="${kind}"]`);
  await figure.scrollIntoViewIfNeeded();
  await expect(figure).toBeVisible();
  const status = figure.getByTestId("viz-status");
  return {
    figure,
    status,
    button: (name: string) => figure.getByRole("button", { name, exact: true }),
    /** Presses a button until the status shows the verdict: the first press may land before hydration. */
    async press(name: string, verdict: string) {
      await expect(async () => {
        await figure.getByRole("button", { name, exact: true }).click();
        await expect(status).toHaveAttribute("data-verdict", verdict, { timeout: 500 });
      }).toPass();
    },
  };
}

async function fitsAndDescribes(page: Page, figure: Locator) {
  await expect(figure.locator("figcaption")).not.toBeEmpty();
  const frame = (await figure.boundingBox())!;
  const width = page.viewportSize()!.width;
  expect(frame.x).toBeGreaterThanOrEqual(0);
  expect(frame.x + frame.width).toBeLessThanOrEqual(width + 0.5);
  // Nothing inside spills past the figure's edge.
  const spill = await figure.evaluate((f) => {
    const right = f.getBoundingClientRect().right;
    return Array.from(f.querySelectorAll("*"))
      .filter((el) => el.closest(".overflow-x-auto") === null)
      .map((el) => el.getBoundingClientRect().right - right)
      .filter((d) => d > 1).length;
  });
  expect(spill, "content wider than the figure").toBe(0);
  for (const b of await figure.getByRole("button").all()) {
    if (!(await b.isVisible())) continue;
    const box = (await b.boundingBox())!;
    expect(box.height, await b.innerText()).toBeGreaterThanOrEqual(40);
    expect(box.width, await b.innerText()).toBeGreaterThanOrEqual(40);
  }
}

test.describe("number-line jumps", () => {
  test("lands on the sum, and on the same place when the numbers swap", async ({ page }) => {
    const x = await open(page, "addition", "number-line-jumps");
    await fitsAndDescribes(page, x.figure);
    await expect(x.status).toContainText("3 + 4 = 7");
    await expect(x.figure.locator("[data-hop]")).toHaveCount(4);
    await x.press("Swap the numbers", "swapped");
    await expect(x.status).toContainText("4 + 3 = 7");
    await expect(x.figure.locator("[data-hop]")).toHaveCount(3);
    // From the keyboard: one more hop.
    await x.figure.getByRole("button", { name: "More: second number" }).focus();
    await page.keyboard.press("Enter");
    await expect(x.status).toContainText("5 + 3 = 8");
  });
});

test.describe("number line in reverse", () => {
  test("falls off the end when it hops back too far, and lands when it can", async ({ page }) => {
    const x = await open(page, "subtraction", "number-line-reverse");
    await fitsAndDescribes(page, x.figure);
    await expect(x.status).toHaveAttribute("data-verdict", "runs-out");
    await expect(x.figure.locator("[data-lost]")).toHaveCount(2);
    const startAt = x.figure.getByRole("group", { name: "Start at" }).locator("output");
    await expect(async () => {
      await x.button("More: start at").click();
      await expect(startAt).toHaveText("4", { timeout: 500 });
    }).toPass();
    await x.button("More: start at").click();
    await expect(x.status).toHaveAttribute("data-verdict", "lands");
    await expect(x.status).toContainText("5 − 5 = 0");
    await expect(x.figure.locator("[data-lost]")).toHaveCount(0);
  });
});

test.describe("base explorer", () => {
  test("bundles 23 into the numeral for each base", async ({ page }) => {
    const x = await open(page, "place-value", "base-explorer");
    await fitsAndDescribes(page, x.figure);
    await expect(x.status).toHaveAttribute("data-verdict", "bundling");
    await x.press("Bundle all", "numeral");
    await expect(x.status).toContainText("Written in base ten: 23");
    await expect(x.figure.locator('[data-place="1"]')).toHaveAttribute("data-count", "2");
    for (const [base, numeral] of [
      ["5", "43"],
      ["2", "10111"],
    ]) {
      await x.figure
        .getByRole("group", { name: "Base" })
        .getByRole("button", { name: base, exact: true })
        .click();
      await expect(x.status).toHaveAttribute("data-verdict", "bundling");
      await x.press("Bundle all", "numeral");
      await expect(x.status.locator(".font-mono")).toHaveText(numeral);
      await fitsAndDescribes(page, x.figure);
    }
    // Opening a bundle keeps the total and undoes the numeral.
    await x.press("Unbundle", "bundling");
    await x.press("Bundle", "numeral");
    await expect(x.status.locator(".font-mono")).toHaveText("10111");
  });
});

test.describe("array builder", () => {
  test("turns 3 rows of 4 into 4 rows of 3", async ({ page }) => {
    const x = await open(page, "multiplication", "array-builder");
    await fitsAndDescribes(page, x.figure);
    const array = x.figure.getByTestId("array");
    await expect(array).toHaveAttribute("data-rows", "3");
    await expect(array).toHaveAttribute("data-columns", "4");
    await x.press("Turn it on its side", "turned");
    await expect(array).toHaveAttribute("data-rows", "4");
    await expect(array).toHaveAttribute("data-columns", "3");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("sharing tool", () => {
  test("deals 17 among 5 as 3 each with 2 left", async ({ page }) => {
    const x = await open(page, "division", "sharing-tool");
    await fitsAndDescribes(page, x.figure);
    await expect(async () => {
      await x.button("Deal a round").click();
      await expect(x.figure.locator('[data-share="1"]')).toHaveCount(5, { timeout: 500 });
    }).toPass();
    await expect(x.figure.locator("[data-left]")).toHaveAttribute("data-left", "12");
    await x.button("Deal them all").click();
    await expect(x.status).toHaveAttribute("data-verdict", "shared");
    await expect(x.figure.locator('[data-share="3"]')).toHaveCount(5);
    await expect(x.figure.locator("[data-left]")).toHaveAttribute("data-left", "2");
    await expect(x.button("Deal a round")).toBeDisabled();
  });
});

test.describe("pairing tiles", () => {
  test("pairs the odd tiles out, and leaves one alone when the total is odd", async ({ page }) => {
    const x = await open(page, "even-odd", "pairing-tiles");
    await fitsAndDescribes(page, x.figure);
    await expect(x.status).toHaveAttribute("data-verdict", "even");
    await expect(x.figure.locator("[data-alone]")).toHaveCount(0);
    await x.press("More: solid tiles", "odd");
    await expect(x.figure.locator("[data-alone]")).toHaveCount(1);
    await expect(x.status).toContainText("9 is odd");
  });
});

test.describe("sorting tray", () => {
  const CARDS: Array<[string, string]> = [
    ["Seven is greater than five.", "Statement"],
    ["Seven is less than five.", "Statement"],
    ["Is seven greater than five?", "Question"],
    ["Add seven to five.", "Command"],
    ["Seven is a big number.", "Too vague"],
    ["Every even number greater than 2 is the sum of two primes.", "Statement"],
    ["There are exactly 412 pages in this book.", "Statement"],
    ["Please shut the door.", "Command"],
  ];

  test("marks a wrong sort, then accepts the right one", async ({ page }) => {
    const x = await open(page, "statements", "sorting-tray");
    await fitsAndDescribes(page, x.figure);
    const pick = (text: string, bin: string) =>
      x.figure
        .getByRole("group", { name: `Sort: ${text}` })
        .getByRole("button", { name: bin, exact: true });
    await expect(async () => {
      await pick(CARDS[0][0], "Question").click();
      await expect(pick(CARDS[0][0], "Question")).toHaveAttribute("aria-pressed", "true", {
        timeout: 500,
      });
    }).toPass();
    for (const [text, bin] of CARDS.slice(1)) await pick(text, bin).click();
    await x.button("Check").click();
    await expect(x.status).toHaveAttribute("data-verdict", "some-wrong");
    await pick(CARDS[0][0], "Statement").click();
    await x.button("Check").click();
    await expect(x.status).toHaveAttribute("data-verdict", "all-right");
  });
});

test.describe("switchboard", () => {
  test("lights the lamps by the truth tables, from the keyboard too", async ({ page }) => {
    const x = await open(page, "connectives", "switchboard");
    await fitsAndDescribes(page, x.figure);
    const lamp = (name: string) => x.figure.locator(`[data-lamp="${name}"]`);
    await expect(x.status).toHaveAttribute("data-verdict", "true-false");
    await expect(lamp("p-or-q")).toHaveAttribute("data-on", "true");
    await expect(lamp("p-and-q")).toHaveAttribute("data-on", "false");
    await expect(lamp("not-p-and-q")).toHaveAttribute("data-on", "true");
    const q = x.figure.getByRole("group", { name: "Switches" }).getByRole("button").nth(1);
    await expect(async () => {
      await q.focus();
      await page.keyboard.press("Space");
      await expect(x.status).toHaveAttribute("data-verdict", "true-true", { timeout: 500 });
    }).toPass();
    await expect(lamp("p-and-q")).toHaveAttribute("data-on", "true");
    await expect(lamp("not-p-and-q")).toHaveAttribute("data-on", "false");
    await expect(x.figure.locator('tr[aria-current="true"]')).toHaveCount(1);
  });
});

test.describe("argument mapper", () => {
  test("shows standard form once every sentence is placed", async ({ page }) => {
    const x = await open(page, "arguments", "argument-mapper");
    await fitsAndDescribes(page, x.figure);
    const place = (text: string, role: string) =>
      x.figure
        .getByRole("group", { name: `Sort: ${text}` })
        .getByRole("button", { name: role, exact: true });
    await expect(async () => {
      await place("The shop must be shut today.", "Conclusion").click();
      await expect(place("The shop must be shut today.", "Conclusion")).toHaveAttribute(
        "aria-pressed",
        "true",
        { timeout: 500 },
      );
    }).toPass();
    await place("It is a public holiday.", "Premise").click();
    await place("The shop never opens on public holidays.", "Premise").click();
    await place("I had wanted to buy some rice.", "Neither").click();
    await x.button("Check").click();
    await expect(x.status).toHaveAttribute("data-verdict", "all-right");
    const form = x.figure.getByTestId("standard-form");
    await expect(form).toContainText("So: The shop must be shut today.");
    await expect(form.locator("li")).toHaveCount(2);
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("world grid", () => {
  test("finds no counterexample to a valid form, and one to an invalid form", async ({ page }) => {
    const x = await open(page, "validity", "world-grid");
    await fitsAndDescribes(page, x.figure);
    await x.press("Open every world", "valid");
    await expect(x.figure.locator("[data-counterexample]")).toHaveCount(0);
    await x.figure
      .getByRole("group", { name: "Argument" })
      .getByRole("button", { name: "Either, this", exact: true })
      .click();
    await expect(x.status).toHaveAttribute("data-verdict", "hunting");
    // World 1 is P true, Q true: both premises true, "not Q" false.
    await x.figure.locator('[data-world="0"]').click();
    await expect(x.status).toHaveAttribute("data-verdict", "invalid");
    await expect(x.figure.locator('[data-world="0"]')).toHaveAttribute(
      "data-counterexample",
      "true",
    );
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("counterexample hunter", () => {
  test("stops at the first counterexample, and only reports evidence when none is found", async ({
    page,
  }) => {
    const x = await open(page, "counterexamples", "counterexample-hunter");
    await fitsAndDescribes(page, x.figure);
    const claim = (letter: string) =>
      x.figure
        .getByRole("group", { name: "Claim" })
        .getByRole("button", { name: letter, exact: true })
        .click();
    await x.press("Test up to 100", "refuted");
    await expect(x.figure.locator('[data-state="fails"]')).toHaveAttribute("data-n", "9");
    await claim("B");
    await x.press("Test up to 100", "refuted");
    await expect(x.figure.locator('[data-state="fails"]')).toHaveAttribute("data-n", "40");
    await expect(x.figure.locator('[data-state="holds"]')).toHaveCount(39);
    await expect(x.status).toContainText("1681 = 41 × 41");
    await claim("D");
    await x.press("Test up to 100", "survived");
    await expect(x.figure.locator('[data-state="holds"]')).toHaveCount(100);
    await expect(x.status).toContainText("evidence, not proof");
  });
});

test.describe("definition tester", () => {
  test("catches the last-digit draft on the base-five case, and passes the exact one", async ({
    page,
  }) => {
    const x = await open(page, "definitions", "definition-tester");
    await fitsAndDescribes(page, x.figure);
    await x.press("Test seven, written 12 in base five", "too-broad");
    await expect(x.figure.locator('[data-case="7-base-5"]')).toHaveAttribute("data-agree", "false");
    await x.figure
      .getByRole("group", { name: "Draft" })
      .getByRole("button", { name: "C", exact: true })
      .click();
    await expect(x.status).toHaveAttribute("data-verdict", "untested");
    await x.press("Test them all", "agrees");
    await x.figure
      .getByRole("group", { name: "Draft" })
      .getByRole("button", { name: "D", exact: true })
      .click();
    await x.press("Test them all", "too-narrow");
    await expect(x.status).toContainText("Too narrow");
    await fitsAndDescribes(page, x.figure);
  });
});
