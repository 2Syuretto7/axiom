import { expect, type Locator, type Page } from "@playwright/test";

/**
 * Helpers for using the tutor in a browser test. Locally the AI is the
 * stand-in in tests/support/mock-anthropic.mjs, whose replies are fixed; a
 * preview uses the real tutor, so only the shape of a reply is checked there.
 */
export const REAL_AI = Boolean(process.env.BASE_URL);

/** The stand-in's replies (tests/support/mock-anthropic.mjs), and the tutor's fixed ones. */
export const MOCK = {
  hint: "Here is a nudge: look again at exactly what the question asks for",
  open: "Let us talk it through.",
  redirect: "Ask me from the practice question itself",
  declined: "I won't hand you the answer",
};

/** A preview whose AI key the API does not accept has no tutor to test. */
export async function tutorConfigured(page: Page): Promise<boolean> {
  if (!REAL_AI) return true;
  const health = await page.request.get("/api/health");
  return ((await health.json()) as { ai?: boolean }).ai === true;
}

export function tutorPanel(page: Page): Locator {
  return page.getByRole("dialog", { name: "Tutor" });
}

/** The Tutor tab in the top bar: the tutor is a tab, never a floating button. */
export function tutorTab(page: Page): Locator {
  return page.getByRole("banner").getByRole("button", { name: "Tutor", exact: true });
}

/** From the Tutor tab, or from a question's own button, which turns the tutor to that question. */
export async function openTutor(page: Page, question?: Locator): Promise<Locator> {
  await (
    question
      ? question.getByRole("button", { name: "Ask the tutor about this question" })
      : tutorTab(page)
  ).click();
  const panel = tutorPanel(page);
  await expect(panel).toBeVisible();
  await expect(panel.getByRole("textbox", { name: "Your message to the tutor" })).toBeFocused();
  await expect(panel.getByText("Loading the conversation…")).toHaveCount(0);
  return panel;
}

/** On a laptop the tutor sits in a right-hand panel; on a phone or tablet it is a bottom sheet. */
export async function expectTutorPlaced(page: Page, panel: Locator) {
  // Measure where it comes to rest, after it slides in.
  await panel.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
  const viewport = page.viewportSize()!;
  const box = (await panel.boundingBox())!;
  if (viewport.width >= 1024) {
    expect(Math.round(box.x + box.width)).toBe(viewport.width);
    expect(Math.round(box.width)).toBe(360);
    expect(Math.round(box.height)).toBe(viewport.height);
    // The page makes room for it, so nothing sits underneath.
    const main = (await page.locator("main").filter({ visible: true }).boundingBox())!;
    expect(main.x + main.width).toBeLessThanOrEqual(box.x + 1);
  } else {
    expect(Math.round(box.width)).toBe(viewport.width);
    expect(Math.round(box.y + box.height)).toBe(viewport.height);
    expect(box.height).toBeLessThan(viewport.height);
  }
}

/** Sends a message and waits for the reply to be saved. Returns the reply. */
export async function ask(page: Page, panel: Locator, message: string): Promise<Locator> {
  const replies = panel.locator('[data-testid="tutor-message"][data-role="tutor"]');
  const before = await replies.count();
  const box = panel.getByRole("textbox", { name: "Your message to the tutor" });
  await box.fill(message);
  await box.press("Enter");
  await expect(replies).toHaveCount(before + 1, { timeout: REAL_AI ? 90_000 : 15_000 });
  await expect(panel.getByRole("status")).toHaveText("The tutor replied.", {
    timeout: REAL_AI ? 90_000 : 15_000,
  });
  const reply = replies.last();
  await expect(reply).not.toBeEmpty();
  return reply;
}

export async function closeTutor(page: Page, how: "escape" | "button" = "escape") {
  const panel = tutorPanel(page);
  if (how === "escape") {
    await panel.getByRole("textbox", { name: "Your message to the tutor" }).focus();
    await page.keyboard.press("Escape");
  } else {
    await panel.getByRole("button", { name: "Close the tutor" }).click();
  }
  await expect(panel).toHaveCount(0);
  await expect(tutorTab(page)).toBeFocused();
  await expect(tutorTab(page)).toHaveAttribute("aria-expanded", "false");
}
