import { expect, test, type Page } from "@playwright/test";

/**
 * The bar at the top of every page stays where it is while the page scrolls
 * beneath it, at every size, and nothing on the page covers it.
 */
const PAGES = [
  "/",
  "/lessons/f1.counting",
  "/capstones/f1.mini-1",
  "/map",
  "/map/f1.counting",
  "/settings",
  "/portfolio",
  "/no-such-page",
];

async function scrollFar(page: Page) {
  // A short page on a large screen has nothing to scroll; lengthen it so the
  // bar is tested on every page, not only the long ones.
  await page.evaluate(() => {
    const main = document.querySelector("main") ?? document.body;
    if (document.documentElement.scrollHeight - innerHeight < 1500) {
      const spacer = document.createElement("div");
      spacer.style.height = "2000px";
      main.append(spacer);
    }
  });
  // Scroll again on each try: content that streams in or a font that swaps
  // after the first scroll can move the page under it (scroll anchoring).
  await expect
    .poll(() =>
      page.evaluate(() => {
        window.scrollTo(0, 1200);
        return Math.round(window.scrollY);
      }),
    )
    .toBe(1200);
}

for (const path of PAGES) {
  test(`the top bar stays put on ${path}`, async ({ page }) => {
    await page.goto(path);
    const bar = page.getByRole("banner");
    await expect(bar).toBeVisible();
    const before = await bar.boundingBox();
    expect(before?.y).toBe(0);

    await scrollFar(page);

    await expect(bar).toBeInViewport();
    const after = await bar.boundingBox();
    expect(after?.y, "the bar moved with the page").toBe(0);
    expect(after?.height).toBe(before?.height);
    const onTop = await bar.evaluate((el) => {
      const r = el.getBoundingClientRect();
      const points = [0.1, 0.5, 0.9].map((f) => [r.left + r.width * f, r.top + r.height / 2]);
      return points.every(([x, y]) => el.contains(document.elementFromPoint(x, y)));
    });
    expect(onTop, "the page shows through or over the bar").toBe(true);
  });
}
