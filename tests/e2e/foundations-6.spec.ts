import { expect, test, type Locator, type Page } from "@playwright/test";
import { fitsAndDescribes, openViz, sortCards } from "./viz-helpers";

/**
 * Every visualisation in Foundations 6, at each size: it fits the screen, it
 * describes itself in words, its controls are big enough to tap, and using it
 * shows what the lesson says it shows.
 */
const open = (page: Page, lesson: string, kind: string) => openViz(page, `f6.${lesson}`, kind);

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

/** The horizontal centre of a mark on a number line, in pixels. */
const centre = async (mark: Locator) => {
  const box = (await mark.boundingBox())!;
  return box.x + box.width / 2;
};

async function times(button: Locator, n: number) {
  for (let i = 0; i < n; i++) await button.click();
}

const MINUS = "−";

test.describe("both sides at once", () => {
  test("keeps the order when adding, reverses it for a negative and loses it for 0", async ({
    page,
  }) => {
    const x = await open(page, "inequalities", "inequality-mover");
    await fitsAndDescribes(page, x.figure);
    const a = x.figure.locator('[data-mark="a"]');
    const b = x.figure.locator('[data-mark="b"]');
    await expect(x.status).toHaveAttribute("data-verdict", "reversed");
    await expect(x.status).toContainText(`${MINUS}6 > ${MINUS}15`);
    expect(await centre(a)).toBeGreaterThan(await centre(b));
    await x.press("More: number", "reversed");
    await x.button("More: number").click();
    await x.button("More: number").click();
    await expect(x.status).toHaveAttribute("data-verdict", "lost");
    await expect(x.status).toContainText("0 = 0");
    await x.button("More: number").click();
    await expect(x.status).toHaveAttribute("data-verdict", "kept");
    await expect(x.status).toContainText("2 < 5");
    expect(await centre(a)).toBeLessThan(await centre(b));
    await choose(x.figure, "Add", "To both sides", "kept");
    await choose(x.figure, `${MINUS}6 < ${MINUS}3`, "Start from", "kept");
    for (let i = 0; i < 5; i++) await x.button("Less: number").click();
    await expect(x.button("Less: number")).toBeDisabled();
    await expect(x.status).toContainText(`Add ${MINUS}4 to both: ${MINUS}10 < ${MINUS}7`);
    await expect(x.status).toHaveAttribute("data-verdict", "kept");
    await choose(x.figure, "Multiply by", "To both sides", "reversed");
    await expect(x.status).toContainText("24 > 12");
    expect(await centre(a)).toBeGreaterThan(await centre(b));
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("means or side effect", () => {
  test("marks a wrong sort, then accepts the right one", async ({ page }) => {
    await sortCards(page, "f6.trolley", "double-effect-sorter", [
      [
        "Switch: you turn the tram onto a side track, where it kills one worker, to save five.",
        "As a side effect",
      ],
      [
        "Footbridge: you push a man off a bridge so that his body stops the tram before it reaches five.",
        "As a means",
      ],
      [
        "Transplant: a surgeon kills one visitor to give his organs to five patients.",
        "As a means",
      ],
      [
        "A doctor gives a dying patient enough morphine to stop her pain, foreseeing that it will also shorten her life a little.",
        "As a side effect",
      ],
      [
        "Bombers destroy a weapons factory, foreseeing that people living beside it will be killed.",
        "As a side effect",
      ],
      [
        "Bombers kill people in a town to frighten their government into surrendering.",
        "As a means",
      ],
      [
        "Loop: you turn the tram onto a side track that rejoins the main track, where one worker's body will stop it before it reaches the five.",
        "As a means",
      ],
    ]);
  });
});

test.describe("steps of an examination", () => {
  test("marks a wrong sort, then accepts the right one", async ({ page }) => {
    await sortCards(page, "f6.socrates", "elenchus-sorter", [
      ["Cephalus: justice is telling the truth and giving back what you owe.", "An answer"],
      [
        "Socrates: should you give a weapon back to a friend who has lost his mind?",
        "A counterexample",
      ],
      ["Laches: courage is standing firm in battle.", "An answer"],
      ["Socrates: some soldiers fight bravely while they retreat.", "A counterexample"],
      ["Laches: then courage is endurance of the soul.", "An answer"],
      ["Socrates: but foolish endurance is not admirable, and courage is.", "A counterexample"],
      ["Socrates: so we have not found what courage is.", "At a loss"],
    ]);
  });
});

test.describe("which way round", () => {
  test("marks a wrong sort, then accepts the right one", async ({ page }) => {
    await sortCards(page, "f6.euthyphro", "euthyphro-sorter", [
      [
        "A thermometer reads 40 degrees, and the water is at 40 degrees.",
        "Approved because it is so",
      ],
      ["A move is legal in chess, and the rules of chess allow it.", "So because it is approved"],
      [
        "A careful examiner accepts a proof, and the proof is correct.",
        "Approved because it is so",
      ],
      ["A batter is out, and the umpire has given the batter out.", "So because it is approved"],
      [
        "A note is worth 500 rupees, and the Reserve Bank issued it as a 500-rupee note.",
        "So because it is approved",
      ],
      ["A doctor diagnoses a broken bone, and the bone is broken.", "Approved because it is so"],
      [
        'The word "dog" means dog, and speakers of English use it to mean dog.',
        "So because it is approved",
      ],
    ]);
  });
});

test.describe("what rounds to the same", () => {
  test("rounds halfway up and the smallest step below it down", async ({ page }) => {
    const x = await open(page, "rounding", "rounding-bounds");
    await fitsAndDescribes(page, x.figure);
    const stretch = x.figure.getByTestId("stretch");
    await expect(x.status).toHaveAttribute("data-verdict", "up");
    await expect(x.status).toContainText("26.47 to one decimal place is 26.5");
    await expect(stretch).toHaveAttribute("data-lower", "26.45");
    await expect(stretch).toHaveAttribute("data-upper", "26.55");
    await x.press("Nudge down", "up");
    await expect(x.figure.getByTestId("number")).toHaveText("26.46");
    await x.button("Nudge down").click();
    await expect(x.status).toHaveAttribute("data-verdict", "halfway");
    await expect(x.status).toContainText("exactly halfway");
    await x.button("Nudge down").click();
    await expect(x.status).toHaveAttribute("data-verdict", "down");
    await expect(x.status).toContainText("26.44 to one decimal place is 26.4");
    await expect(stretch).toHaveAttribute("data-lower", "26.35");
    await expect(stretch).toHaveAttribute("data-upper", "26.45");
    await choose(x.figure, "Nearest ten", "Round", "up");
    await expect(x.status).toContainText("is 30");
    await expect(x.status).toContainText("at most 5");
    await expect(stretch).toHaveAttribute("data-lower", "25");
    await expect(stretch).toHaveAttribute("data-upper", "35");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("vague or sharp", () => {
  test("marks a wrong sort, then accepts the right one", async ({ page }) => {
    await sortCards(page, "f6.sorites", "vagueness-sorter", [
      ["a heap of sand", "Vague"],
      ["an even number", "Sharp"],
      ["tall", "Vague"],
      ["aged 18 or over", "Sharp"],
      ["bald", "Vague"],
      ["a prime number", "Sharp"],
      ["a child", "Vague"],
      ["a number that rounds to 2650 to the nearest ten", "Sharp"],
    ]);
  });
});

test.describe("which sameness", () => {
  test("marks a wrong sort, then accepts the right one", async ({ page }) => {
    await sortCards(page, "f6.theseus", "identity-sorter", [
      ["My neighbour and I drive the same car: the same model, in the same colour.", "Qualitative"],
      [
        "This is the same car I bought ten years ago, with new tyres and a new engine.",
        "Numerical",
      ],
      ["Identical twins have the same face.", "Qualitative"],
      ["The evening star is the same planet as the morning star: both are Venus.", "Numerical"],
      ["I ordered the same dish as you.", "Qualitative"],
      ["The teacher who taught me at school is the same person who now runs it.", "Numerical"],
      ["The Ganga at Varanasi is the same river it was a thousand years ago.", "Numerical"],
    ]);
  });
});

test.describe("powers of ten", () => {
  test("compares orders of magnitude, and divides to say how many times", async ({ page }) => {
    const x = await open(page, "magnitude", "magnitude-ladder");
    await fitsAndDescribes(page, x.figure);
    const sizes = x.figure.getByTestId("sizes");
    await expect(x.status).toHaveAttribute("data-verdict", "larger");
    await expect(x.status).toContainText("Orders of magnitude 8 and 3, which differ by 5");
    await expect(x.status).toContainText("roughly 43,000 times");
    await expect(sizes).toContainText("384,400,000");
    await expect(sizes).toContainText("8,849");
    await choose(x.figure, "Atom", "Compare", "smaller");
    await expect(x.status).toContainText(`Orders of magnitude ${MINUS}10 and 3`);
    await expect(x.status).toContainText("the second is about 8.8");
    await expect(sizes).toContainText("0.0000000001");
    expect(await centre(x.figure.locator('[data-mark="1"]'))).toBeLessThan(
      await centre(x.figure.locator('[data-mark="2"]')),
    );
    await choose(x.figure, "Everest", "Compare", "same");
    await expect(x.status).toContainText("Choose two different lengths");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("halving the distance", () => {
  test("leaves a part of the track at every stage, and brings Achilles close but never level", async ({
    page,
  }) => {
    const x = await open(page, "zeno", "halving-run");
    await fitsAndDescribes(page, x.figure);
    const stage = x.figure.getByTestId("stage");
    const runner = x.figure.locator('[data-mark="runner"]');
    await expect(x.status).toHaveAttribute("data-verdict", "start");
    await expect(x.button("Start again")).toBeDisabled();
    await expect(async () => {
      await x.button("Next stage").click();
      await expect(stage).toHaveAttribute("data-count", "1", { timeout: 500 });
    }).toPass();
    await expect(x.status).toContainText("1/2 of the track");
    const early = await centre(runner);
    await times(x.button("Next stage"), 9);
    await expect(stage).toHaveAttribute("data-count", "10");
    await expect(x.status).toContainText("1,023/1,024 of the track");
    await expect(x.status).toContainText("less than a thousandth");
    expect(await centre(runner)).toBeGreaterThan(early);
    await choose(x.figure, "Achilles and the tortoise", "Race", "start");
    await expect(stage).toHaveAttribute("data-count", "0");
    await times(x.button("Next stage"), 4);
    await expect(x.status).toContainText("Achilles has run 111.1 m");
    await expect(x.status).toContainText("0.01 m ahead");
    const achilles = await centre(x.figure.locator('[data-mark="achilles"]'));
    expect(await centre(x.figure.locator('[data-mark="tortoise"]'))).toBeGreaterThan(achilles);
    await times(x.button("Next stage"), 4);
    await expect(x.button("Next stage")).toBeDisabled();
    await x.button("Start again").click();
    await expect(stage).toHaveAttribute("data-count", "0");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("trapping a square root", () => {
  test("never lands on root 2, and lands on root 9 at once", async ({ page }) => {
    const x = await open(page, "irrational", "root-squeeze");
    await fitsAndDescribes(page, x.figure);
    const steps = x.figure.getByTestId("steps");
    await expect(x.status).toHaveAttribute("data-verdict", "trapped");
    await expect(steps).toHaveAttribute("data-count", "3");
    await expect(steps).toContainText("1.9881 < 2 < 2.0164");
    await expect(x.status).toContainText("between 1.41 and 1.42");
    await expect(async () => {
      await x.button("Next digit").click();
      await expect(steps).toHaveAttribute("data-count", "4", { timeout: 500 });
    }).toPass();
    await expect(x.status).toContainText("between 1.414 and 1.415");
    await choose(x.figure, "9", "Square root of", "exact");
    await expect(steps).toHaveAttribute("data-count", "1");
    await expect(x.status).toContainText("√9 = 3");
    await expect(x.button("Next digit")).toBeDisabled();
    await choose(x.figure, "5", "Square root of", "trapped");
    await expect(x.status).toContainText("between 2 and 3");
    await fitsAndDescribes(page, x.figure);
  });
});

test.describe("the divided line", () => {
  test("marks a wrong sort, then accepts the right one", async ({ page }) => {
    await sortCards(page, "f6.cave", "divided-line-sorter", [
      ["A prisoner in the cave takes the shadow of a horse for a horse.", "Imagining"],
      ["Someone takes the reflection of a tree in a pond for a real tree.", "Imagining"],
      ["A farmer judges by looking that the horse in the field is healthy.", "Belief"],
      ["A student measures the diagonal of a drawn square and finds that it is 1.41 cm.", "Belief"],
      [
        "A geometer uses a drawn square to prove that its diagonal squared is twice its side squared.",
        "Thinking",
      ],
      [
        "A mathematician reasons from the assumption that every whole number is even or odd.",
        "Thinking",
      ],
      [
        "A philosopher grasps what justice itself is, by reason alone, with no examples or pictures.",
        "Understanding",
      ],
    ]);
  });
});

test.describe("which doubt reaches it", () => {
  test("marks a wrong sort, then accepts the right one", async ({ page }) => {
    await sortCards(page, "f6.dream", "doubt-sorter", [
      ["That the far-off tower is round.", "The senses deceive"],
      ["That the stick half in the water is bent.", "The senses deceive"],
      ["That I am sitting by the fire in my dressing gown.", "Dreaming"],
      ["That I have hands.", "Dreaming"],
      ["That two and three make five.", "The evil demon"],
      ["That a square has four sides.", "The evil demon"],
      ["That there are shapes and colours at all.", "The evil demon"],
    ]);
  });
});
