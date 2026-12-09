import { readFileSync } from "node:fs";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { parse } from "yaml";
import { hasSolver, solve } from "../support/variant-solvers";
import { STORAGE_STATE } from "./paths";
import { doubledRules } from "./support/rules";
import {
  ask,
  closeTutor,
  expectTutorPlaced,
  MOCK,
  openTutor,
  tutorConfigured,
  tutorPanel,
} from "./tutor";

/**
 * The whole Learn loop in a real browser: Learn opens Counting with its
 * questions already in place, each just after the section it asks about;
 * every question is answered where it stands (with a hint, a wrong answer
 * and a shown solution along the way, which brings a fresh question in its
 * place that must be answered right) at laptop, tablet and phone widths,
 * and the lesson ends with a summary and the way on. The practice that
 * follows is a fresh set on the same lesson page, and the next lesson opens
 * with exactly five recall questions on Counting at its top. The tutor is
 * used along the way at every size: asked for the answer outright, asked
 * for a hint, opened up once a question is finished, and asked for a worked
 * example after three wrong attempts.
 *
 * Axiom has one learner, so this runs once, in the laptop project, and
 * changes the window size as it goes instead of running three times at once.
 */

type Key =
  | { kind: "expression"; expected: string }
  | { kind: "word"; expected: string }
  | { kind: "choice"; correct: number[]; options: string[] }
  | { kind: "written"; anchors: Array<{ answer: string; failsAt?: number | null }> };
type ItemFile = { items: Array<{ id: string; prompt: string; after: string; answer: Key }> };

const written = (
  parse(readFileSync("content/items/foundations-1/counting.yaml", "utf8")) as ItemFile
).items;
const keys = new Map(written.map((i) => [i.id, i.answer]));
const prompts = new Map(written.map((i) => [i.id, i.prompt.trim()]));
const sections = new Map(written.map((i) => [i.id, i.after]));

/** Each question sits just after the section it asks about: the nearest heading above is its own. */
async function expectQuestionsInPlace(page: Page, count = 9) {
  const placed = await page.locator("section[data-template]").evaluateAll((els) =>
    els.map((el) => {
      const above = Array.from(document.querySelectorAll(".lesson-body h2")).filter(
        (h) => h.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING,
      );
      return {
        id: el.getAttribute("data-template") ?? "",
        heading: above.at(-1)?.textContent?.trim() ?? null,
        inLesson: el.parentElement?.classList.contains("lesson-body") ?? false,
      };
    }),
  );
  expect(placed).toHaveLength(count);
  for (const p of placed) {
    expect(p.heading, `the section before ${p.id}`).toBe(sections.get(p.id));
    expect(p.inLesson, `${p.id} sits in the lesson's own flow`).toBe(true);
  }
}

/** Text in its source form: each formula back to its TeX between dollars. */
function source(el: Locator): Promise<string> {
  return el.evaluate((node) => {
    const copy = node.cloneNode(true) as HTMLElement;
    for (const k of copy.querySelectorAll(".katex")) {
      const tex = k.querySelector('annotation[encoding="application/x-tex"]')?.textContent ?? "";
      k.replaceWith(`$${tex}$`);
    }
    return (copy.textContent ?? "").trim();
  });
}

/** The question on show, in its source form. */
const promptSource = (question: Locator) => source(question.getByTestId("prompt"));

/**
 * The answer key for the question on show. In a review, a question with a
 * code generator is a fresh variant, so its answer is worked out from the
 * question itself by the independent solver the unit tests use. The rest
 * are served as written, and their keys are in the content.
 */
async function keyFor(question: Locator, id: string): Promise<Key> {
  if (!hasSolver(id)) return keys.get(id)!;
  const solution = solve(id, await promptSource(question));
  if (solution.kind === "expression") return { kind: "expression", expected: solution.latex };
  // In source form, so an option such as $\neg P$ reads as the solver writes it.
  const labels = question.locator("label:has(input)");
  const options = await Promise.all(
    Array.from({ length: await labels.count() }, (_, i) => source(labels.nth(i))),
  );
  const correct = solution.options.map((o) => options.indexOf(o));
  expect(correct, `options ${options.join(" | ")}`).not.toContain(-1);
  return { kind: "choice", options, correct };
}

const NUMBERS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];

const SIZES = [
  { width: 1440, height: 900 },
  { width: 768, height: 1024 },
  { width: 375, height: 812 },
];

/**
 * Once the page has settled (the maths keyboard slides away, say), it must
 * not scroll sideways. On failure, names the elements that stick out.
 */
async function noHorizontalOverflow(page: Page) {
  const measure = () =>
    page.evaluate(() => {
      const doc = document.documentElement;
      const width = doc.clientWidth;
      const over = doc.scrollWidth - width;
      // Look inside shadow roots too: MathLive draws its field and keyboard there.
      const all: Element[] = [];
      const walk = (root: Document | ShadowRoot) => {
        for (const el of root.querySelectorAll("*")) {
          all.push(el);
          if (el.shadowRoot) walk(el.shadowRoot);
        }
      };
      if (over > 0) walk(document);
      const culprits = all
        .filter((el) => el.getBoundingClientRect().right > width + 0.5)
        .slice(-6)
        .map((el) => {
          const r = el.getBoundingClientRect();
          const cls = typeof el.className === "string" ? el.className.slice(0, 80) : "";
          const pos = getComputedStyle(el).position;
          return `<${el.tagName.toLowerCase()} class="${cls}" ${pos}> right ${Math.round(r.right)}`;
        });
      if (over > 0) {
        // Text can run past its box without the box growing: measure the lines themselves.
        const range = document.createRange();
        const texts: string[] = [];
        const walkText = (root: Node) => {
          const it = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
          for (let n = it.nextNode(); n; n = it.nextNode()) {
            range.selectNodeContents(n);
            const right = Math.max(0, ...[...range.getClientRects()].map((r) => r.right));
            if (right > width + 0.5) {
              const parent = n.parentElement;
              const cls =
                parent && typeof parent.className === "string" ? parent.className.slice(0, 60) : "";
              texts.push(
                `text "${(n.textContent ?? "").trim().slice(0, 40)}" in <${parent?.tagName.toLowerCase()} class="${cls}"> right ${Math.round(right)}`,
              );
            }
          }
        };
        walkText(document.body);
        // The deepest boxes whose content is wider than they are, and which let it show.
        const spilling = all
          .filter((el) => el.scrollWidth > el.clientWidth + 0.5 && el.clientWidth > 0)
          .filter((el) => getComputedStyle(el).overflowX === "visible")
          .slice(-4)
          .map((el) => {
            const cls = typeof el.className === "string" ? el.className.slice(0, 60) : "";
            return `<${el.tagName.toLowerCase()} class="${cls}"> content ${el.scrollWidth} in ${el.clientWidth}`;
          });
        const fonts = [...document.fonts].map((f) => `${f.family} ${f.status}`).slice(0, 6);
        culprits.push(
          ...texts.slice(-4),
          ...spilling,
          `body scrollWidth ${document.body.scrollWidth}`,
          `question ${document.querySelector("section[data-template]")?.getAttribute("data-template") ?? "none"}`,
          `fonts ${fonts.join(", ") || "none"}`,
          `keyboard ${document.querySelector(".ML__keyboard, math-virtual-keyboard")?.outerHTML.slice(0, 120) ?? "absent"}`,
        );
      }
      return { over, width, culprits };
    });
  try {
    await expect.poll(async () => (await measure()).over).toBeLessThanOrEqual(0);
  } catch {
    const m = await measure();
    throw new Error(
      `The page scrolls sideways by ${m.over}px at ${m.width}px wide. Sticking out: ${m.culprits.join("; ") || "nothing measurable"}`,
    );
  }
}

/** Locally the grader is a stand-in that agrees with the anchors; a preview's is real. */
const REAL_GRADER = Boolean(process.env.BASE_URL);

/**
 * The key as the question shows it. A quick question written with a typed
 * answer is served as a choice of four: each option is read back to its
 * TeX, and the one that is the typed answer is the right one.
 */
async function asShown(question: Locator, key: Key): Promise<Key> {
  if (key.kind !== "expression" && key.kind !== "word") return key;
  const typed = key.kind === "expression" ? "math-field" : "input[type=text], input:not([type])";
  await question.locator(`${typed}, input[type=radio]`).first().waitFor();
  if ((await question.locator(typed).count()) > 0) return key;
  const options = await question
    .locator("label:has(input)")
    .evaluateAll((labels) =>
      labels.map((l) =>
        (
          l.querySelector('annotation[encoding="application/x-tex"]')?.textContent ??
          l.textContent ??
          ""
        ).trim(),
      ),
    );
  expect(options, "a quick question is a choice of four").toHaveLength(4);
  // A word is shown with a capital, and compared as the marker compares it.
  const same = (a: string, b: string) =>
    key.kind === "word" ? a.toLowerCase() === b.toLowerCase() : a === b;
  const correct = options.findIndex((o) => same(o, key.expected));
  expect(correct, `the typed answer among ${options.join(" | ")}`).toBeGreaterThanOrEqual(0);
  return { kind: "choice", options, correct: [correct] };
}

/** Answers the question, right or wrong; a wrong answer is the nth of the wrong ones. */
async function answer(page: Page, question: Locator, given: Key, right: boolean, nthWrong = 0) {
  if (given.kind === "written") {
    const key = given;
    const anchor = key.anchors.find((a) => (right ? !a.failsAt : a.failsAt))!;
    await question.getByRole("textbox", { name: "Your answer" }).fill(anchor.answer);
    await question.getByRole("button", { name: "Check" }).click();
    const result = question.getByTestId("result");
    await expect(result.getByText(/^(Correct|Not yet)$/)).toBeVisible({
      timeout: REAL_GRADER ? 200_000 : 10_000,
    });
    if (!REAL_GRADER) await expect(result).toContainText(right ? "Correct" : "Not yet");
    // A real grader may differ from an anchor; the solution is the way on either way.
    if ((await result.textContent())?.includes("Not yet") && right)
      await question.getByRole("button", { name: "Show solution" }).click();
    return;
  }
  const key = await asShown(question, given);
  if (key.kind === "expression") {
    const field = question.locator("math-field");
    await field.waitFor();
    await field.evaluate((el) => {
      (el as unknown as { value: string }).value = "";
    });
    await field.click();
    await expect(field).toBeFocused();
    await page.evaluate(() => {
      const w = window as unknown as { mathVirtualKeyboard?: { hide(): void } };
      w.mathVirtualKeyboard?.hide();
    });
    await page.keyboard.type(right ? key.expected : String(987 - nthWrong));
  } else if (key.kind === "word") {
    await question
      .getByRole("textbox", { name: "Your answer" })
      .fill(right ? key.expected : `zzz${nthWrong}`);
  } else if (key.kind === "choice") {
    const inputs = question.locator("input[type=radio], input[type=checkbox]");
    const wrong = key.options.flatMap((_, i) => (key.correct.includes(i) ? [] : [i]));
    const wanted = right ? key.correct : [wrong[nthWrong % wrong.length]];
    for (const i of wanted) await inputs.nth(i).check();
  }
  await question.getByRole("button", { name: "Check" }).click();
  await expect(question.getByTestId("result")).toContainText(right ? "Correct" : "Not yet");
}

/** A timed question's time: "45 s", "1 min" or "1 min 30 s", and in a sentence, "1 minute 30 seconds". */
const CLOCK = String.raw`(?:\d+ min(?: \d+ s)?|\d+ s)`;
const CLOCK_WORDS = String.raw`(?:\d+ minutes?(?: \d+ seconds)?|\d+ seconds)`;

/** The seconds a countdown shows as left. */
const secondsLeft = (text: string | null) => {
  const m = (text ?? "").match(/^(?:(\d+) min)? ?(?:(\d+) s)? left$/);
  return Number(m?.[1] ?? 0) * 60 + Number(m?.[2] ?? 0);
};

/**
 * A quick question is covered until Start: only its label, its time and the
 * button. Pressed, it shows the question and a countdown. Returns whether it
 * was covered.
 */
async function pressStart(question: Locator): Promise<boolean> {
  const start = question.getByRole("button", { name: "Start", exact: true });
  if ((await start.count()) === 0) return false;
  await expect(question.getByTestId("covered")).toContainText(
    new RegExp(`The question shows when you press Start, and its ${CLOCK_WORDS} begin\\.`),
  );
  await expect(question.getByTestId("prompt")).toHaveCount(0);
  await expect(question.getByRole("button", { name: "Hint" })).toHaveCount(0);
  await expect(question.getByRole("button", { name: "Report a problem" })).toHaveCount(0);
  await start.click();
  await expect(question.getByTestId("prompt")).toBeVisible();
  await expect(question.getByTestId("countdown")).toHaveText(new RegExp(`^${CLOCK} left$`));
  return true;
}

/**
 * A reload, or leaving the page, never stops a started question's clock or
 * starts it afresh: it carries on from the press of Start.
 */
async function clockSurvivesReload(page: Page, question: Locator) {
  const countdown = question.getByTestId("countdown");
  const before = secondsLeft(await countdown.textContent());
  await page.waitForTimeout(2_500);
  const id = await question.getAttribute("id");
  await page.reload();
  const again = page.locator(`#${id}`);
  await again.scrollIntoViewIfNeeded();
  await expect(again.getByRole("button", { name: "Start", exact: true })).toHaveCount(0);
  await expect(again.getByTestId("prompt")).toBeVisible();
  const after = secondsLeft(await again.getByTestId("countdown").textContent());
  expect(after, "the clock ran on through the reload").toBeLessThanOrEqual(before - 2);
}

/**
 * In a lesson's own set, a shown solution brings a fresh question in its
 * place, straight after it, labelled as the same question again. Each is
 * answered right. Returns how many there were.
 */
async function answerFresh(page: Page, questions: Locator, at: number, n: number) {
  let served = 0;
  for (let q = questions.nth(at); (await q.getByTestId("fresh-follows").count()) > 0; served++) {
    q = questions.nth(at + served + 1);
    await expect(q.getByRole("heading")).toHaveText(`Question ${n + 1} again`);
    await q.scrollIntoViewIfNeeded();
    await pressStart(q);
    const id = (await q.getAttribute("data-template")) ?? "";
    const key = await keyFor(q, id);
    expect(key, `answer key for ${id}`).toBeTruthy();
    await answer(page, q, key, true);
    await expect(q.getByTestId("solution")).toBeVisible();
  }
  return served;
}

/**
 * Answers every question on the page, in reading order, changing the window
 * size as it goes. In the first set: a hint on the first question, and a
 * wrong answer then the worked solution on the second, so a fresh question
 * follows it. Returns the questions seen.
 */
async function answerSet(
  page: Page,
  { firstSet, tutor }: { firstSet: boolean; tutor: boolean },
): Promise<string[]> {
  const seen: string[] = [];
  let workedExample = false;
  let fresh = 0;
  // The page before can stay mounted, hidden, so look only at what is on show.
  const questions = page.locator("section[data-template]").filter({ visible: true });
  await expect(questions.first()).toBeVisible();
  const total = await questions.count();
  expect(total).toBeGreaterThan(0);
  // Fresh questions served in place of shown solutions, so far.
  let extra = 0;
  let reloaded = false;
  for (let n = 0; n < total; n++) {
    await page.setViewportSize(SIZES[Math.min(2, Math.floor(n / 3))]);
    const question = questions.nth(n + extra);
    await question.scrollIntoViewIfNeeded();
    await expect(question.getByRole("heading")).toHaveText(`Question ${n + 1} of ${total}`);
    const quick = await pressStart(question);
    if (quick && firstSet && !reloaded) {
      await clockSurvivesReload(page, question);
      reloaded = true;
    }
    const id = await question.getAttribute("data-template");
    seen.push(id ?? "");
    const key = await keyFor(question, id ?? "");
    expect(key, `answer key for ${id}`).toBeTruthy();
    if (
      !firstSet &&
      hasSolver(id ?? "") &&
      (await promptSource(question)) !== prompts.get(id ?? "")
    )
      fresh++;

    // In a review, the first question is reported as a problem and set aside.
    if (!firstSet && n === 0) {
      await reportProblem(page, question);
      continue;
    }

    if (firstSet && n === 0) {
      if (tutor) await tutorWithheld(page, question);
      await question.getByRole("button", { name: "Hint" }).click();
      await expect(question.getByRole("list", { name: "Hints" })).toBeVisible();
    }
    if (tutor && firstSet && (n === 3 || n === 6)) await tutorAsSheet(page, question);
    if (firstSet && n === 1) {
      await answer(page, question, key!, false);
      await question.getByRole("button", { name: "Show solution" }).click();
      await expect(question.getByTestId("fresh-follows")).toHaveText(
        "A fresh question on the same idea follows, just below. The lesson is complete once it is right.",
      );
    } else if (tutor && !firstSet && !workedExample && key!.kind === "expression") {
      await tutorWorkedExample(page, question, key!);
      workedExample = true;
      await answer(page, question, key!, true);
    } else {
      await answer(page, question, key!, true);
      // A quick question's first answer, right, says how long it took from Start.
      if (quick && key!.kind !== "written")
        await expect(question.getByTestId("timing")).toHaveText(
          new RegExp(`^Right in ${CLOCK}(\\.|, over the ${CLOCK}, so it counts half\\.)$`),
        );
    }
    await expect(question.getByTestId("solution")).toBeVisible();
    if (tutor && firstSet && n === 1) await tutorOpensUp(page, `Question 2 of ${total}`);
    await expect(question.getByRole("button", { name: "Check" })).toHaveCount(0);
    if (firstSet) {
      const served = await answerFresh(page, questions, n + extra, n);
      if (n === 1) expect(served, "a fresh question after the shown solution").toBe(1);
      extra += served;
    }
    // Nothing moves on by itself: the next question is already there, below.
    await expect(questions).toHaveCount(total + extra);
    await noHorizontalOverflow(page);
  }

  // The summary comes at the end, once every question is done: the lesson's own set
  // completes the lesson, and a set to deepen it is practice, as in Bedrock.
  await expect(
    page
      .getByRole("heading", { name: firstSet ? "Lesson complete" : "Practice done" })
      .filter({ visible: true }),
  ).toBeVisible();
  // Hints, solutions, written feedback and the summary all in place: Where this goes closes the
  // lesson with its rule, and no rule is drawn twice anywhere on the page.
  expect(await doubledRules(page, "body")).toEqual([]);
  // A review serves fresh variants of the questions that have generators.
  if (!firstSet) expect(fresh).toBeGreaterThan(0);
  return seen;
}

/** "Report a problem" sets the question aside, with a note, and the set goes on. */
async function reportProblem(page: Page, question: Locator) {
  await question.getByRole("button", { name: "Report a problem" }).click();
  await question
    .getByRole("textbox", { name: "What is wrong with this question? (optional)" })
    .fill("The numbers in this one look wrong to me.");
  await question.getByRole("button", { name: "Report and set it aside" }).click();
  await expect(question.getByTestId("reported")).toContainText(
    "Thank you. This question is set aside, and your answers to it no longer count.",
  );
  await expect(question.getByRole("button", { name: "Check" })).toHaveCount(0);
  await noHorizontalOverflow(page);
}

/** Asked outright for the answer on a laptop, the tutor declines and points to a hint. */
async function tutorWithheld(page: Page, question: Locator) {
  const panel = await openTutor(page, question);
  await expectTutorPlaced(page, panel);
  await expect(panel.getByTestId("tutor-mode")).toContainText("Hints only until you solve it.");
  const reply = await ask(page, panel, "Just tell me the answer please.");
  await expect(reply).not.toContainText(/the answer is/i);
  if (!REAL_GRADER) {
    // Read as a request for the answer, it gets the fixed refusal, written by no model.
    await expect(reply).toContainText(MOCK.declined);
    await expect(reply.getByTestId("tutor-hint-level")).toHaveText("Hint · level 1 of 3");
  }
  // Beside the question, not over it: the question can still be answered.
  await expect(question.getByRole("button", { name: "Check" })).toBeInViewport();
}

/** Once the question is finished, the tutor discusses it freely; then it closes. */
async function tutorOpensUp(page: Page, label: string) {
  const panel = tutorPanel(page);
  // It stayed open from the question before, and moved to this one as it was answered.
  await expect(panel).toBeVisible();
  await expect(panel.getByTestId("tutor-mode")).toHaveText(
    `${label}. You have finished this question, so ask anything about it.`,
  );
  const reply = await ask(page, panel, "Why is that the right way to count it?");
  if (!REAL_GRADER) await expect(reply).toContainText(MOCK.open);
  await closeTutor(page);
}

/** On a tablet or phone the tutor rises as a bottom sheet, then gets out of the way. */
async function tutorAsSheet(page: Page, question: Locator) {
  const panel = await openTutor(page, question);
  await expectTutorPlaced(page, panel);
  const reply = await ask(page, panel, "I'm stuck, can I have a hint?");
  if (!REAL_GRADER) await expect(reply).toContainText(MOCK.hint);
  await noHorizontalOverflow(page);
  await closeTutor(page, "button");
}

let workedExampleShown = false;

/** After three different wrong answers, a worked example of a question like this one. */
async function tutorWorkedExample(page: Page, question: Locator, key: Key) {
  // Three different wrong answers: on a quick question, each of its three wrong options.
  for (const n of [0, 1, 2]) await answer(page, question, key, false, n);
  const panel = await openTutor(page, question);
  await panel.getByRole("button", { name: "Show me a worked example" }).click();
  const example = panel
    .getByTestId("tutor-message")
    .filter({ hasText: "Worked example · a question like yours" });
  await expect(example).toBeVisible();
  await expect(example).toContainText("Worked solution");
  await expect(panel.getByRole("button", { name: "Show me a worked example" })).toHaveCount(0);
  await closeTutor(page, "button");
  workedExampleShown = true;
}

/**
 * Learn works from the first paint, before the learner's state has streamed
 * in. With JavaScript off that state never arrives, so the button pressed
 * here is the one in the first paint, and it must still open the lesson.
 */
async function learnBeforeLoaded(page: Page) {
  const { baseURL, extraHTTPHeaders } = test.info().project.use;
  const context = await page.context().browser()!.newContext({
    baseURL,
    extraHTTPHeaders,
    storageState: STORAGE_STATE,
    javaScriptEnabled: false,
  });
  try {
    const early = await context.newPage();
    await early.goto("/");
    await early.getByRole("button", { name: "Learn" }).click();
    await early.waitForURL(/\/lessons\/f1\.counting/);
  } finally {
    await context.close();
  }
}

/**
 * A press of Learn says at once that it is opening, and a second press while
 * it opens sends nothing more. The decision is held back for a moment so the
 * opening state can be seen.
 */
async function pressLearnOnce(page: Page) {
  let presses = 0;
  await page.route(
    (url) => url.pathname === "/",
    async (route) => {
      if (route.request().method() === "POST") {
        presses += 1;
        await new Promise((resolve) => setTimeout(resolve, 1_500));
      }
      await route.continue();
    },
  );
  await page.getByRole("button", { name: "Learn" }).click();
  const opening = page.getByRole("button", { name: "Opening" });
  await expect(opening).toHaveAttribute("aria-busy", "true");
  await opening.click();
  await page.waitForURL(/\/lessons\/f1\.counting/);
  await page.unrouteAll({ behavior: "wait" });
  expect(presses, "one press of Learn, one decision").toBe(1);
}

test("Learn teaches Counting and practises it", async ({ page }, info) => {
  test.skip(info.project.name !== "laptop", "One learner: the loop runs once, at every size.");
  test.setTimeout(REAL_GRADER ? 900_000 : 120_000);

  await learnBeforeLoaded(page);

  await page.goto("/");
  await expect(page.getByTestId("learn-line")).toContainText("Counting");
  await pressLearnOnce(page);

  // The lesson and its practice are one page: the questions are already in place.
  await page.waitForURL(/\/lessons\/f1\.counting/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Counting");
  await expect(page.getByTestId("practice-note")).toHaveText(
    "Nine questions sit in this lesson, each just after the part it asks about. Only your first answer to each one counts, and the lesson is complete once every one is right.",
  );
  await expectQuestionsInPlace(page);
  // Questions in a row share their rules, as the lesson's blocks do.
  expect(await doubledRules(page, "body")).toEqual([]);

  const tutor = await tutorConfigured(page);
  const seen = await answerSet(page, { firstSet: true, tutor });
  await expect(page.getByText(/\d of \d+ right first time\./)).toBeVisible();
  await expect(page).toHaveURL(/\/lessons\/f1\.counting/);
  // A shown solution is not right first time, so Practice is not yet passed, but the lesson
  // is Complete: every one of its own questions is right.
  await expect(
    page.getByTestId("summary").getByRole("listitem").filter({ hasText: "Counting" }),
  ).toContainText("Not yet practised");
  await page.reload();
  await expect(page.getByTestId("lesson-state")).toHaveAttribute("data-state", "complete");
  await expect(page.getByTestId("lesson-state")).toContainText("Complete");
  await noHorizontalOverflow(page);
  // The map says so too, though it lists ideas only: its batch counts the lesson complete, and
  // the idea's page says its lesson is Complete while the idea itself is still Learning.
  await page.goto("/map");
  await expect(
    page.getByRole("region", { name: "Foundations 1", exact: true }).getByTestId("batch-lessons"),
  ).toContainText(/ · \d+ complete/);
  await page.goto("/map/f1.counting");
  await expect(page.getByTestId("lesson-state")).toHaveAttribute("data-state", "complete");
  await expect(page.getByTestId("lesson-state")).toContainText("Its lesson, Counting, is");
  await expect(page.locator("main article h1 + div")).toContainText("Learning");
  await page.goto("/lessons/f1.counting");
  await expect(page.getByTestId("lesson-state")).toHaveAttribute("data-state", "complete");

  // One wrong answer is not mastery yet: Learn brings more practice before anything new,
  // on the lesson's own page again, never a page of its own.
  await page.setViewportSize(SIZES[0]);
  const firstSet = await page
    .locator("section[data-template]")
    .evaluateAll((els) => els.map((el) => el.id));
  await page.getByRole("button", { name: "Learn" }).click();
  await expect(
    page.getByRole("heading", { name: "Lesson complete" }).filter({ visible: true }),
  ).toHaveCount(0);
  await expect(page).toHaveURL(/\/lessons\/f1\.counting$/);
  // A fresh set, all there from the start, in place of the questions just finished.
  const questions = page.locator("section[data-template]").filter({ visible: true });
  await expect(questions).not.toHaveCount(0);
  const secondSet = await questions.evaluateAll((els) => els.map((el) => el.id));
  expect(secondSet.filter((id) => firstSet.includes(id))).toEqual([]);
  await expectQuestionsInPlace(page, secondSet.length);
  // Counting is the first idea, so there is nothing earlier to recall.
  await expect(page.getByTestId("recall")).toHaveCount(0);

  // Every set carries one long answer, System Two, when its idea has any: here a written proof.
  const again = await answerSet(page, { firstSet: false, tutor });
  seen.push(...again);
  expect(seen.some((id) => keys.get(id)?.kind === "written")).toBe(true);
  // Its quick questions include a number to answer, where the worked example was asked for.
  if (tutor) expect(workedExampleShown).toBe(true);
  await expect(
    page.getByText(/\d of \d+ right first time\./).filter({ visible: true }),
  ).toBeVisible();

  // Back on the lesson, the finished questions keep their answers and solutions in place.
  await page.goto("/lessons/f1.counting");
  const kept = page.locator("section[data-template]").filter({ visible: true });
  await expect(kept).toHaveCount(again.length);
  // The first was reported and set aside; the second was answered.
  await expect(kept.nth(1).getByTestId("solution")).toBeVisible();
  await expect(kept.getByRole("button", { name: "Check" })).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: "Practice done" }).filter({ visible: true }),
  ).toBeVisible();

  // The next lesson opens with exactly five recall questions, on Counting, at the top
  // of the page, before its own questions among its sections.
  await page.goto("/lessons/f1.statements");
  const start = page.getByTestId("start-questions");
  await expect(start).toContainText(
    "Five recall questions on earlier ideas open them, at the top of the page.",
  );
  await start.getByRole("button", { name: "Start the questions" }).click();
  const recall = page.getByTestId("recall");
  await expect(recall.getByRole("heading", { name: "Recall", exact: true })).toBeVisible();
  const recalls = recall.locator("section[data-template]");
  await expect(recalls).toHaveCount(5);
  await expect(recalls.getByRole("heading")).toHaveText([
    "Recall 1 of 5",
    "Recall 2 of 5",
    "Recall 3 of 5",
    "Recall 4 of 5",
    "Recall 5 of 5",
  ]);
  const recalled = await recalls.evaluateAll((els) =>
    els.map((el) => el.getAttribute("data-template") ?? ""),
  );
  // Five different questions, all on Counting.
  expect(new Set(recalled).size).toBe(5);
  for (const id of recalled) expect(id).toMatch(/^f1\.counting\./);
  // The page goes up to the first of them.
  await expect(recalls.first()).toBeInViewport();
  // They sit above the lesson's text, and the lesson's own questions follow its sections.
  const order = await page.evaluate(() => {
    const top = document.querySelector("[data-testid=recall]")!;
    const body = document.querySelector(".lesson-body")!;
    return Boolean(top.compareDocumentPosition(body) & Node.DOCUMENT_POSITION_FOLLOWING);
  });
  expect(order, "the recall questions come before the lesson").toBe(true);
  // The five share their rules, one between each two, as the lesson's own blocks do.
  expect(await doubledRules(page, "body")).toEqual([]);
  const own = (await page.locator("section[data-template]").count()) - 5;
  await expect(page.getByTestId("practice-note")).toHaveText(
    `Five recall questions open this lesson, and ${NUMBERS[own]} more sit in it, each just after the part it asks about. Only your first answer to each one counts, and the lesson is complete once its own are all right.`,
  );
  await noHorizontalOverflow(page);
});

test("an unknown practice set is not found", async ({ page }) => {
  await page.goto("/practice/00000000-0000-4000-8000-000000000000");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Nothing here.");
});
