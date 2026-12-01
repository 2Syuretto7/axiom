import { expect, test } from "@playwright/test";
import {
  ask,
  closeTutor,
  expectTutorPlaced,
  MOCK,
  openTutor,
  REAL_AI,
  tutorConfigured,
} from "./tutor";

/**
 * The tutor beside a lesson, at each size: it opens in the right place,
 * streams an open discussion of the lesson, sends practice questions back
 * to the practice question, and closes without losing the reader's place.
 * Its behaviour inside practice is tested in the Learn loop (learn.spec.ts).
 */
test.describe("the tutor beside a lesson", () => {
  test.beforeEach(async ({ page }) => {
    test.skip(!(await tutorConfigured(page)), "This preview has no AI key, so no tutor.");
  });

  test("talks the lesson through, and sends practice questions to the practice", async ({
    page,
  }) => {
    await page.goto("/lessons/f1.counting");
    const panel = await openTutor(page);
    await expectTutorPlaced(page, panel);
    await expect(panel.getByTestId("tutor-mode")).toHaveText("Ask about anything in this lesson.");

    const reply = await ask(page, panel, "Why does the last number word give the size?");
    if (!REAL_AI) await expect(reply).toContainText(MOCK.open);

    const redirect = await ask(page, panel, "What is the answer to the fence post question?");
    if (!REAL_AI) await expect(redirect).toContainText(MOCK.redirect);

    // No sideways scrolling with the tutor open.
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      ),
    ).toBeLessThanOrEqual(0);

    await closeTutor(page);
    // The conversation is kept: opening again shows it.
    const again = await openTutor(page);
    await expect(
      again.locator('[data-testid="tutor-message"][data-role="learner"]').filter({
        hasText: "Why does the last number word give the size?",
      }),
    ).not.toHaveCount(0);
    await closeTutor(page, "button");
  });

  test("stays open from one page to the next, until closed", async ({ page }) => {
    await page.goto("/lessons/f1.counting");
    await openTutor(page);
    await page.reload();
    await expect(page.getByRole("dialog", { name: "Tutor" })).toBeVisible();
    await closeTutor(page, "button");
    await page.reload();
    await expect(page.getByRole("button", { name: "Ask the tutor", exact: true })).toBeVisible();
    await expect(page.getByRole("dialog", { name: "Tutor" })).toHaveCount(0);
  });
});

test.describe("the tutor, signed out", () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test("does not answer", async ({ request }) => {
    const r = await request.post("/api/tutor", {
      data: { scope: { kind: "lesson", lessonId: "f1.counting" }, message: "Hello" },
    });
    expect(r.status()).toBe(401);
  });
});

test("the tutor refuses a request from another site", async ({ request }) => {
  const r = await request.post("/api/tutor", {
    headers: { origin: "https://example.org" },
    data: { scope: { kind: "lesson", lessonId: "f1.counting" }, message: "Hello" },
  });
  expect(r.status()).toBe(403);
});
