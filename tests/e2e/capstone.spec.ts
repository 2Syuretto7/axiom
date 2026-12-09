import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import pg from "pg";
import { parse } from "yaml";
import { doubledRules } from "./support/rules";
import { ask, closeTutor, MOCK, openTutor, REAL_AI, tutorConfigured } from "./tutor";

/**
 * Mini-capstone 1 in a real browser: closed until its ideas are mastered;
 * then the brief and the rubric before starting, answers that save as they
 * are written and survive a reload, the hint-only tutor, a submission graded
 * in the background that falls short on one part, a revision, a pass, and
 * the printable portfolio, at laptop, tablet and phone widths.
 *
 * Axiom has one learner, so this runs once, in the laptop project, and
 * changes the window size as it goes. Mastering all thirteen ideas of
 * Foundations 1 in a browser would take hours, so the test opens the
 * capstone by starting a draft in the database directly, as a first save
 * would. That needs the test database, so a preview checks only the page
 * as it is before it opens.
 */

const PATH = "/capstones/f1.mini-1";

type Part = { id: string; answer: { anchors: Array<{ label: string; answer: string }> } };
const parts = (
  parse(readFileSync("content/capstones/foundations-1/mini-1.yaml", "utf8")) as { parts: Part[] }
).parts;
const anchor = (part: string, label: string) =>
  parts.find((p) => p.id === part)!.answer.anchors.find((a) => a.label === label)!.answer;

const SIZES = {
  laptop: { width: 1440, height: 900 },
  tablet: { width: 768, height: 1024 },
  phone: { width: 375, height: 812 },
};

async function fits(page: Page) {
  const over = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(over, "page scrolls sideways").toBeLessThanOrEqual(0);
}

async function withDatabase<T>(run: (db: pg.Client) => Promise<T>): Promise<T> {
  const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();
  try {
    return await run(db);
  } finally {
    await db.end();
  }
}

async function answerBox(page: Page, n: number) {
  return page.getByRole("textbox", { name: `Your answer to part ${n}` });
}

async function waitForGrade(page: Page) {
  await expect(
    page.getByTestId("capstone-status").getByText("Grading", { exact: true }),
  ).toBeVisible();
  // Grading runs in the background; the page looks for the grade every few seconds.
  await expect(page.getByTestId("capstone-verdict")).toBeVisible({ timeout: 60_000 });
}

test.describe("mini-capstone 1", () => {
  test("stays closed until every idea it brings together is mastered", async ({ page }, info) => {
    test.skip(info.project.name !== "laptop", "One learner: runs once");
    test.skip(!REAL_AI, "Locally, the journey below covers the closed page first");
    await page.goto(PATH);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Reasoning about whole numbers",
    );
    await expect(page.getByTestId("brief")).toContainText("hint-only mode");
    await expect(page.getByTestId("capstone-locked")).toBeVisible();
  });

  test("from the brief to a pass, through a revision, at every size", async ({ page }, info) => {
    test.skip(info.project.name !== "laptop", "One learner: runs once, at every size");
    test.skip(REAL_AI, "Needs the test database");
    test.setTimeout(240_000);
    await withDatabase((db) => db.query("delete from capstone_submission"));

    // Closed at first: the ideas have not all passed Practice.
    await page.setViewportSize(SIZES.laptop);
    await page.goto(PATH);
    await expect(page.getByTestId("brief")).toContainText("every criterion must score at least 1");
    await expect(page.getByTestId("capstone-locked")).toContainText("Still to practise");
    await expect(page.getByRole("textbox", { name: /Your answer/ })).toHaveCount(0);

    // Opened, as a first save would.
    await withDatabase((db) =>
      db.query(
        `insert into capstone_submission (learner_id, capstone_id, draft, body, status)
         select id, 'f1.mini-1', 1, '{}', 'draft' from learner`,
      ),
    );
    await page.reload();
    await expect(page.getByTestId("capstone-meta")).toHaveText(
      "About 1.5 hours · 4 parts · Graded by rubric",
    );
    // The rubric is there to read before starting.
    const rubric = page.getByTestId("part-define").getByTestId("part-rubric");
    await rubric.locator("summary").click();
    await expect(rubric).toContainText("Definitions are used exactly as stated");
    await expect(page.getByRole("button", { name: "Submit", exact: true })).toBeDisabled();

    // Answers save as they are written, and survive a reload.
    await (await answerBox(page, 1)).fill(anchor("define", "excellent"));
    await (await answerBox(page, 2)).fill(anchor("sums", "excellent, with letters"));
    await (await answerBox(page, 3)).fill(anchor("refute", "excellent"));
    await (
      await answerBox(page, 4)
    ).fill(anchor("argument", "valid because the conclusion is likely"));
    await expect(page.getByTestId("save-state")).toContainText("Saved at", { timeout: 15_000 });
    await page.reload();
    await expect(await answerBox(page, 3)).toHaveValue(anchor("refute", "excellent"));
    await fits(page);

    // The tutor gives hints only, on the part being written.
    if (await tutorConfigured(page)) {
      await (await answerBox(page, 2)).focus();
      const panel = await openTutor(page);
      await expect(panel.getByTestId("tutor-mode")).toContainText(
        "Hints only, on part 2, Two proofs",
      );
      const reply = await ask(page, panel, "How should I start the second proof?");
      await expect(reply).toContainText(MOCK.hint);
      await closeTutor(page);
    }

    // Submitted, graded in the background: the argument falls short.
    await page.getByRole("button", { name: "Submit", exact: true }).click();
    await expect(page.getByText("this is submission 1 of 3 in this round")).toBeVisible();
    await page.getByRole("button", { name: "Submit for grading" }).click();
    await waitForGrade(page);
    const verdict = page.getByTestId("capstone-verdict");
    await expect(verdict).toContainText("Not yet passed");
    await expect(verdict).toContainText("2 submissions left in this round");
    const argument = page.getByTestId("part-argument");
    await expect(argument.getByTestId("failing-line")).toHaveCount(1);
    await expect(argument.getByTestId("criteria")).toContainText("0 of 2");
    await expect(page.getByTestId("part-define").getByTestId("failing-line")).toHaveCount(0);
    // Each part's marks end it, and the next part's rule divides them from it: no rule is drawn twice.
    expect(await doubledRules(page, "body")).toEqual([]);
    await fits(page);

    // A revision on a tablet starts from the answers submitted.
    await page.setViewportSize(SIZES.tablet);
    await page.getByRole("button", { name: "Revise" }).click();
    await expect(page.getByText("Revision 1 of 2.")).toBeVisible();
    await expect(await answerBox(page, 1)).toHaveValue(anchor("define", "excellent"));
    await (await answerBox(page, 4)).fill(anchor("argument", "excellent"));
    await fits(page);

    // Passed on a phone, and kept in the portfolio.
    await page.setViewportSize(SIZES.phone);
    await page.getByRole("button", { name: "Submit", exact: true }).click();
    await expect(page.getByText("this is submission 2 of 3 in this round")).toBeVisible();
    await page.getByRole("button", { name: "Submit for grading" }).click();
    await waitForGrade(page);
    await expect(verdict).toContainText("Passed with 100 per cent");
    expect(await doubledRules(page, "body")).toEqual([]);
    await fits(page);

    await page.getByRole("link", { name: "Open your portfolio" }).click();
    await expect(page).toHaveURL(/\/portfolio$/);
    const entry = page.getByTestId("portfolio-entry");
    await expect(entry).toHaveCount(1);
    await expect(entry.getByRole("heading", { level: 2 })).toHaveText(
      "Reasoning about whole numbers",
    );
    await expect(entry).toContainText("at draft 2");
    await expect(entry.getByTestId("portfolio-answer")).toHaveCount(4);
    await expect(entry.getByTestId("portfolio-answer").last()).toContainText(
      "Suppose Ravi walked to the station",
    );
    expect(await doubledRules(page, "body")).toEqual([]);
    await fits(page);

    // Printed, it is a plain document: dark ink on white, without the app around it.
    await page.setViewportSize(SIZES.laptop);
    await page.emulateMedia({ media: "print" });
    await expect(page.getByRole("button", { name: "Print or save as PDF" })).toBeHidden();
    await expect(page.locator("header").first()).toBeHidden();
    const colours = await page.evaluate(() => {
      const body = getComputedStyle(document.body);
      return { background: body.backgroundColor, text: body.color };
    });
    expect(colours.background).toBe("rgb(255, 255, 255)");
    expect(colours.text).toBe("rgb(13, 13, 13)");
    await page.emulateMedia({ media: "screen" });

    // The grading is now in Settings' spending list, which leaves its closing rule to the next
    // section's, as in Bedrock.
    await page.goto("/settings");
    await expect(page.getByRole("list", { name: "Spending by job" })).toBeVisible();
    expect(await doubledRules(page, "body")).toEqual([]);
  });
});
