import { expect, test } from "@playwright/test";
import {
  ask,
  closeTutor,
  expectTutorPlaced,
  MOCK,
  openTutor,
  REAL_AI,
  tutorConfigured,
  tutorPanel,
  tutorTab,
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
    await expect(tutorTab(page)).toHaveAttribute("aria-expanded", "false");
    await expect(page.getByRole("dialog", { name: "Tutor" })).toHaveCount(0);
  });

  test("is a tab in the top bar, never a floating button", async ({ page }) => {
    await page.goto("/lessons/f1.counting");
    const tab = tutorTab(page);
    await expect(tab).toBeVisible();
    await expect(tab).toHaveAttribute("aria-expanded", "false");
    // In the bar's row, on its centre line, after the pages' links.
    const bar = (await page.getByRole("banner").boundingBox())!;
    const box = (await tab.boundingBox())!;
    expect(Math.abs(box.y + box.height / 2 - (bar.y + bar.height / 2))).toBeLessThan(2);
    // Nothing floats over the page: no element outside the bar and the open panel is fixed.
    const floating = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("body *")]
        .filter((el) => getComputedStyle(el).position === "fixed")
        .filter((el) => el.getBoundingClientRect().width > 0)
        .map((el) => el.outerHTML.slice(0, 80)),
    );
    expect(floating).toEqual([]);

    // The tab opens the tutor and reads as current while it is open; pressed again, it closes.
    await tab.click();
    const panel = tutorPanel(page);
    await expect(panel).toBeVisible();
    await expect(tab).toHaveAttribute("aria-expanded", "true");
    await expect(tab).toBeInViewport();
    await tab.click();
    await expect(panel).toHaveCount(0);
    await expect(tab).toHaveAttribute("aria-expanded", "false");
  });

  test("shows the Tutor tab only where there is a tutor", async ({ page }) => {
    await page.goto("/map");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(tutorTab(page)).toHaveCount(0);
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
