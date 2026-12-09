import { expect, test } from "@playwright/test";

test.describe("lesson page", () => {
  test("shows the lesson with typeset formulas", async ({ page }) => {
    const response = await page.goto("/lessons/f1.counting");
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Counting");
    await expect(
      page.getByText(/^Foundations 1 · Lesson 1 of \d+ · \d+ min$/).first(),
    ).toBeVisible();
    // No footer, as in Bedrock: the eyebrow says where the lesson sits, and the lesson ends with
    // its last block, whose rule a footer's would only draw again.
    await expect(page.locator("footer")).toHaveCount(0);
    // KaTeX output, with MathML for screen readers.
    await expect(page.locator(".katex").first()).toBeVisible();
    expect(await page.locator("math").count()).toBeGreaterThan(5);
    await expect(page.getByText("Theorem", { exact: false }).first()).toBeVisible();
  });

  test("keeps answers folded until asked", async ({ page }) => {
    await page.goto("/lessons/f1.counting");
    const first = page.locator("details").first();
    const answer = first.getByText("There are 120 people.");
    await expect(answer).toBeHidden();
    await first.getByText("Show answer").click();
    await expect(answer).toBeVisible();
    await expect(first.getByText("Hide answer")).toBeVisible();
  });

  test("says so when a lesson does not exist", async ({ page }) => {
    // With Partial Prefetching the first visit to an unlisted path may stream the
    // shell with status 200 before the page decides it is missing, so check what
    // the learner sees rather than the status code.
    await page.goto("/lessons/f1.no-such-lesson");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Nothing here.");
    await expect(page.getByRole("link", { name: "Go home" })).toBeVisible();
  });
});

test.describe("lesson page, signed out", () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test("sends the visitor to sign in", async ({ page }) => {
    await page.goto("/lessons/f1.counting");
    await expect(page).toHaveURL(/\/sign-in\?next=%2Flessons%2Ff1\.counting/);
  });
});
