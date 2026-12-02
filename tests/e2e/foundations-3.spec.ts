import { expect, test, type Locator, type Page } from "@playwright/test";
import { fitsAndDescribes, openViz, sortCards } from "./viz-helpers";

/**
 * Every visualisation in Foundations 3, at each size: it fits the screen, it
 * describes itself in words, its controls are big enough to tap, and using it
 * shows what the lesson says it shows.
 */
const open = (page: Page, lesson: string, kind: string) => openViz(page, `f3.${lesson}`, kind);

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

test.describe("chair rectangles", () => {
  test("pairs the factors, and finds primes and squares", async ({ page }) => {
    const x = await open(page, "factors", "factor-rectangles");
    await fitsAndDescribes(page, x.figure);
    await expect(x.status).toHaveAttribute("data-verdict", "composite");
    await expect(x.status).toContainText("12 = 1 × 12");
    await expect(x.status).toContainText("Rectangle 1 of 3");
    await x.press("More: chairs", "prime");
    await expect(x.status).toContainText("exactly two factors, 1 and 13");
    await expect(x.button("Next rectangle")).toBeDisabled();
    await times(x.figure.getByRole("button", { name: "More: chairs" }), 3);
    await expect(x.status).toHaveAttribute("data-verdict", "square");
    await times(x.button("Next rectangle"), 2);
    const rectangle = x.figure.getByTestId("rectangle");
    await expect(rectangle).toHaveAttribute("data-rows", "4");
    await expect(rectangle).toHaveAttribute("data-cols", "4");
    await expect(x.status).toContainText("1, 2, 4, 8, 16");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("converse finder", () => {
  test("finds where each converse fails, and one that holds", async ({ page }) => {
    const x = await open(page, "fallacies", "converse-finder");
    await fitsAndDescribes(page, x.figure);
    const kind = (k: string) => x.figure.locator(`[data-kind="${k}"]`);
    await expect(x.status).toHaveAttribute("data-verdict", "converse-fails");
    await expect(kind("q-only")).toHaveCount(5);
    await expect(x.status).toContainText("3, 9, 15, 21 and 27");
    await choose(x.figure, "Multiple of 10", "Conditional", "converse-holds");
    await expect(kind("q-only")).toHaveCount(0);
    await choose(x.figure, "Ends in 0", "Conditional", "converse-fails");
    await expect(kind("q-only")).toHaveCount(3);
    await expect(kind("p-only")).toHaveCount(0);
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("digit splitter", () => {
  test("splits a number into a multiple of 9 and its digit sum", async ({ page }) => {
    const x = await open(page, "divisibility", "digit-splitter");
    await fitsAndDescribes(page, x.figure);
    await expect(x.status).toHaveAttribute("data-verdict", "divisible");
    await expect(x.figure.getByTestId("split")).toContainText("= 738 + 18");
    await expect(x.status).toContainText("756 = 9 × 84");
    await x.press("More: units", "not-divisible");
    await expect(x.status).toContainText("remainder of 1");
    await choose(x.figure, "3", "Test for", "not-divisible");
    await times(x.figure.getByRole("button", { name: "More: units" }), 2);
    await expect(x.status).toHaveAttribute("data-verdict", "divisible");
    await expect(x.status).toContainText("759 = 3 × 253");
    await choose(x.figure, "9", "Test for", "not-divisible");
    await expect(x.status).toContainText("remainder of 3");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("sieve", () => {
  test("leaves the 25 primes up to 100 after 2, 3, 5 and 7", async ({ page }) => {
    const x = await open(page, "primes", "sieve");
    await fitsAndDescribes(page, x.figure);
    await expect(x.status).toHaveAttribute("data-verdict", "step-0");
    await x.press("Cross out multiples of 2", "step-1");
    await expect(x.status).toContainText("4 = 2 × 2");
    await x.button("Cross out multiples of 3").click();
    await expect(x.status).toContainText("9 = 3 × 3");
    await x.button("Cross out multiples of 5").click();
    await expect(x.status).toContainText("25 = 5 × 5");
    await x.button("Cross out multiples of 7").click();
    await expect(x.status).toHaveAttribute("data-verdict", "done");
    await expect(x.figure.locator('[data-state="prime"]')).toHaveCount(25);
    await expect(x.figure.locator('[data-state="crossed"]')).toHaveCount(74);
    await expect(x.status).toContainText("25 primes up to 100");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("meaning pinner", () => {
  test("finds a false premise with one meaning, and a shift with both true", async ({ page }) => {
    const x = await open(page, "equivocation", "meaning-pinner");
    await fitsAndDescribes(page, x.figure);
    const premise = (n: number) => x.figure.locator(`[data-premise="${n}"]`);
    await expect(x.status).toHaveAttribute("data-verdict", "fixed-false");
    await expect(premise(2)).toHaveAttribute("data-true", "false");
    await choose(x.figure, "an empty plate", 'Premise 2 reads "nothing" as', "shift");
    await expect(premise(1)).toHaveAttribute("data-true", "true");
    await expect(premise(2)).toHaveAttribute("data-true", "true");
    await choose(x.figure, "an empty plate", 'Premise 1 reads "nothing" as', "fixed-false");
    await expect(premise(1)).toHaveAttribute("data-true", "false");
    await choose(x.figure, "no thing", 'Premise 2 reads "nothing" as', "both-false");
    await choose(x.figure, "Feather", "Argument", "fixed-false");
    await choose(x.figure, "pale", 'Premise 2 reads "light" as', "shift");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("dilemma tester", () => {
  test("finds the numbers that fall between the two options", async ({ page }) => {
    const x = await open(page, "false-dilemma", "dilemma-tester");
    await fitsAndDescribes(page, x.figure);
    const missed = x.figure.locator('[data-fits="false"]');
    await expect(x.status).toHaveAttribute("data-verdict", "no-gap");
    await expect(missed).toHaveCount(0);
    await choose(x.figure, "Prime or composite", "Claim", "false-dilemma");
    await expect(missed).toHaveCount(2);
    await expect(x.status).toContainText("0 and 1 are neither prime nor composite");
    await choose(x.figure, "Squares", "Claim", "false-dilemma");
    await expect(missed).toHaveCount(20);
    await expect(x.status).toContainText("3, 6, 7, 8");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("factor tree", () => {
  test("splits two ways and ends at the same primes", async ({ page }) => {
    const x = await open(page, "factorisation", "factor-tree");
    await fitsAndDescribes(page, x.figure);
    const rows = x.figure.locator("[data-row]");
    await expect(x.status).toHaveAttribute("data-verdict", "splitting");
    await expect(async () => {
      await x.button("Split again").click();
      await expect(rows).toHaveCount(2, { timeout: 500 });
    }).toPass();
    await expect(x.status).toContainText("60 = 6 × 10");
    await x.button("Split again").click();
    await expect(x.status).toHaveAttribute("data-verdict", "done");
    await expect(x.status).toContainText("= 2² × 3 × 5");
    await choose(x.figure, "Smallest prime", "Split by", "splitting");
    await expect(rows).toHaveCount(1);
    await times(x.button("Split again"), 3);
    await expect(x.status).toHaveAttribute("data-verdict", "done");
    await expect(rows).toHaveCount(4);
    await expect(x.status).toContainText("60 = 2 × 2 × 3 × 5 = 2² × 3 × 5");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("square tiler", () => {
  test("fits common factors exactly, and the highest is the largest tile", async ({ page }) => {
    const x = await open(page, "hcf", "square-tiler");
    await fitsAndDescribes(page, x.figure);
    const floor = x.figure.getByTestId("floor");
    await expect(x.status).toHaveAttribute("data-verdict", "fits");
    await expect(floor).toHaveAttribute("data-tiles", "54");
    await x.press("More: tile side", "gaps");
    await expect(x.status).toContainText("24 = 4 × 5 + 4");
    await times(x.figure.getByRole("button", { name: "More: tile side" }), 7);
    await expect(x.status).toHaveAttribute("data-verdict", "largest");
    await expect(floor).toHaveAttribute("data-tiles", "6");
    await expect(x.status).toContainText("hcf(24, 36) = 12");
    await choose(x.figure, "8 by 15", "Floor", "gaps");
    await times(x.figure.getByRole("button", { name: "Less: tile side" }), 7);
    await expect(x.status).toHaveAttribute("data-verdict", "largest");
    await expect(x.status).toContainText("hcf(8, 15) = 1");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("flash timeline", () => {
  test("meets at the lowest common multiple, sooner when factors are shared", async ({ page }) => {
    const x = await open(page, "lcm", "bell-timeline");
    await fitsAndDescribes(page, x.figure);
    const timeline = x.figure.getByTestId("timeline");
    await expect(x.status).toHaveAttribute("data-verdict", "shared");
    await expect(timeline).toHaveAttribute("data-meetings", "2");
    await expect(x.status).toContainText("24 and 48");
    await expect(async () => {
      await x.figure.getByRole("button", { name: "More: second" }).click();
      await expect(timeline).toHaveAttribute("data-meetings", "3", { timeout: 500 });
    }).toPass();
    await expect(x.status).toContainText("every 18 seconds");
    await x.figure.getByRole("button", { name: "Less: first" }).click();
    await expect(x.status).toHaveAttribute("data-verdict", "coprime");
    await expect(timeline).toHaveAttribute("data-meetings", "1");
    await expect(x.status).toContainText("5 × 9 = 45");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("reason chain", () => {
  test("comes back round to the claim, or ends in something checkable", async ({ page }) => {
    const x = await open(page, "begging", "reason-chain");
    await fitsAndDescribes(page, x.figure);
    await expect(x.status).toHaveAttribute("data-verdict", "asking");
    await expect(async () => {
      await x.button("Ask why").click();
      await expect(x.figure.locator("[data-step]")).toHaveCount(2, { timeout: 500 });
    }).toPass();
    await x.button("Ask why").click();
    await expect(x.status).toHaveAttribute("data-verdict", "circular");
    await expect(x.figure.locator('[data-repeat="true"]')).toHaveCount(1);
    await choose(x.figure, "The bridge", "Argument", "asking");
    await times(x.button("Ask why"), 2);
    await expect(x.status).toHaveAttribute("data-verdict", "grounded");
    await expect(x.figure.locator('[data-repeat="true"]')).toHaveCount(0);
    await choose(x.figure, "Smoking", "Argument", "asking");
    await x.button("Ask why").click();
    await expect(x.status).toHaveAttribute("data-verdict", "circular");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("square cutter", () => {
  test("cuts squares one division at a time, ending at the hcf", async ({ page }) => {
    const x = await open(page, "euclid", "euclid-rectangles");
    await fitsAndDescribes(page, x.figure);
    const rectangle = x.figure.getByTestId("rectangle");
    await expect(x.status).toHaveAttribute("data-verdict", "cutting");
    await expect(async () => {
      await x.button("Cut squares").click();
      await expect(rectangle).toHaveAttribute("data-squares", "2", { timeout: 500 });
    }).toPass();
    await expect(x.status).toContainText("30 = 2 × 12 + 6");
    await x.button("Cut squares").click();
    await expect(x.status).toHaveAttribute("data-verdict", "done");
    await expect(x.status).toContainText("hcf(30, 12) = 6");
    await expect(rectangle).toHaveAttribute("data-squares", "4");
    await choose(x.figure, "21 by 8", "Rectangle", "cutting");
    await times(x.button("Cut squares"), 5);
    await expect(x.status).toHaveAttribute("data-verdict", "done");
    await expect(x.status).toContainText("hcf(21, 8) = 1");
    await expect(x.figure.locator("[data-line]")).toHaveCount(5);
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("slope walker", () => {
  test("likely links make an unlikely chain", async ({ page }) => {
    const x = await open(page, "slippery-slope", "slope-walker");
    await fitsAndDescribes(page, x.figure);
    const futures = x.figure.getByTestId("futures");
    await expect(x.status).toHaveAttribute("data-verdict", "likely");
    await expect(futures).toHaveAttribute("data-left", "256");
    await expect(async () => {
      await x.figure.getByRole("button", { name: "More: links" }).click();
      await expect(futures).toHaveAttribute("data-left", "192", { timeout: 500 });
    }).toPass();
    const more = x.figure.getByRole("button", { name: "More: links" });
    await more.click();
    await expect(futures).toHaveAttribute("data-left", "144");
    await expect(x.status).toHaveAttribute("data-verdict", "likely");
    await more.click();
    await expect(futures).toHaveAttribute("data-left", "108");
    await expect(x.status).toHaveAttribute("data-verdict", "unlikely");
    await more.click();
    await expect(x.status).toContainText("81 of the 256 futures");
    await choose(x.figure, "1 in 2", "Each link holds", "unlikely");
    await expect(futures).toHaveAttribute("data-left", "16");
    await times(x.figure.getByRole("button", { name: "Less: links" }), 3);
    await expect(x.status).toHaveAttribute("data-verdict", "even");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("hidden cause", () => {
  test("shows the weather behind the pattern", async ({ page }) => {
    const x = await open(page, "correlation", "hidden-cause");
    await fitsAndDescribes(page, x.figure);
    const scatter = x.figure.getByTestId("scatter");
    await expect(x.status).toHaveAttribute("data-verdict", "pattern");
    await expect(scatter).toHaveAttribute("data-days", "12");
    await choose(x.figure, "Mark the weather", "Show", "marked");
    await expect(x.figure.locator('[data-hot="true"]')).toHaveCount(6);
    await choose(x.figure, "Hot days only", "Show", "no-pattern");
    await expect(scatter).toHaveAttribute("data-days", "6");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("source sorter", () => {
  test("marks a wrong sort, then accepts the right one", async ({ page }) => {
    await sortCards(page, "f3.source", "source-sorter", [
      [
        "She says the new road plan is badly costed, but she lives on the far side of town, so we can ignore her figures.",
        "Fallacy",
      ],
      [
        "The witness has been caught lying under oath before, so his word alone should not convict anyone.",
        "Fair point",
      ],
      [
        "Every independent engineer who has examined the bridge says it is safe, so it is very probably safe.",
        "Fair point",
      ],
      ["A famous cricketer says this diet cures diabetes, so it does.", "Fallacy"],
      [
        "Millions of people believe the full moon makes people behave strangely, so it must be true.",
        "Fallacy",
      ],
      [
        "You tell me to exercise more, but you never exercise, so your argument is worthless.",
        "Fallacy",
      ],
      [
        "Most of the passengers heard the announcement say platform 4, so the train is probably at platform 4.",
        "Fair point",
      ],
      [
        "The study praising the drug was paid for by the company that makes it, so its methods deserve a careful check.",
        "Fair point",
      ],
    ]);
  });
});

test.describe("straw man sorter", () => {
  test("marks a wrong sort, then accepts the right one", async ({ page }) => {
    await sortCards(page, "f3.straw-man", "straw-man-sorter", [
      [
        "View: some homework is unnecessary. Reply: so you think homework is pointless? Practice is how anyone learns anything.",
        "Straw man",
      ],
      [
        "View: some homework is unnecessary. Reply: which homework? Most of what we set is practice the lessons need, so the unnecessary part may be smaller than you think.",
        "Meets the view",
      ],
      [
        "View: speed limits should be lower near schools at school times. Reply: so you want everyone crawling everywhere all day? The city would grind to a halt.",
        "Straw man",
      ],
      [
        "View: speed limits should be lower near schools at school times. Reply: crossings with wardens already slow the traffic there at those times, so a lower limit would add little.",
        "Meets the view",
      ],
      [
        "View: the city should spend a little less on new roads and a little more on buses. Reply: tearing up the roads would ruin anyone who carries tools to work.",
        "Straw man",
      ],
      [
        "View: the city should spend a little less on new roads and a little more on buses. Reply: bus use here has fallen for ten years even as fares dropped, so more money may not bring more riders.",
        "Meets the view",
      ],
    ]);
  });
});
