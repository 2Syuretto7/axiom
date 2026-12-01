import { expect, test, type Page } from "@playwright/test";

/**
 * The home page is one screen: the bar, the headline, Learn and the footer
 * all fit, so it never needs a scrollbar. Each size is a common screen less
 * the browser's own bars, from a small phone with its toolbars showing to a
 * 1920 by 1080 laptop at 150 per cent.
 */
const SIZES: Record<string, { width: number; height: number }[]> = {
  phone: [
    { width: 320, height: 480 },
    { width: 360, height: 560 },
    { width: 375, height: 548 },
    { width: 390, height: 664 },
    { width: 430, height: 740 },
  ],
  tablet: [
    { width: 768, height: 920 },
    { width: 820, height: 1080 },
    { width: 1024, height: 680 },
  ],
  laptop: [
    { width: 1280, height: 560 },
    { width: 1280, height: 639 },
    { width: 1366, height: 657 },
    { width: 1440, height: 789 },
    { width: 1536, height: 730 },
    { width: 1920, height: 969 },
  ],
};

async function settled(page: Page) {
  await expect(page.getByTestId("learn-line")).not.toHaveText(/^\s*$/);
  await page.evaluate(() => document.fonts.ready);
  // The headline and the lines under it fade in; wait until they stop moving.
  await page.waitForTimeout(1200);
}

test("the home page fits one screen without scrolling", async ({ page }, info) => {
  const sizes = SIZES[info.project.name] ?? [];
  expect(sizes.length).toBeGreaterThan(0);
  for (const size of sizes) {
    await page.setViewportSize(size);
    await page.goto("/");
    await settled(page);
    const fit = await page.evaluate(() => ({
      page: document.documentElement.scrollHeight,
      screen: window.innerHeight,
      footer: Math.round(document.querySelector("footer")?.getBoundingClientRect().bottom ?? 0),
    }));
    expect
      .soft(fit.page, `page height at ${size.width}x${size.height}`)
      .toBeLessThanOrEqual(fit.screen);
    expect
      .soft(fit.footer, `footer bottom at ${size.width}x${size.height}`)
      .toBeLessThanOrEqual(fit.screen);
  }
});
