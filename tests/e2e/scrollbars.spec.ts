import { inflateSync } from "node:zlib";
import { expect, test, type Browser, type Page } from "@playwright/test";

/**
 * Scrollbars are Axiom's own: 8px, square and quiet, on the page and on every
 * scrolling area inside it, with a thumb in the theme's scrollbar colour
 * (app/globals.css, "Scrollbars"). Touch screens keep their own scrollbars.
 * Room for the page's scrollbar is kept whether or not the page scrolls, so
 * nothing shifts sideways moving from a page that fits the screen to a long
 * one.
 */
const BAR = 8;
const SHORT_PAGE = "/";
const LONG_PAGE = "/lessons/f1.counting";
// The tokens: grey 500 and 300 in the dark theme, grey 400 and 600 in the light one.
const THUMB = {
  dark: { rest: "rgb(107, 107, 107)", hover: "rgb(179, 179, 179)" },
  light: { rest: "rgb(143, 143, 143)", hover: "rgb(77, 77, 77)" },
};

/**
 * The colour of one pixel on screen, from a 1px screenshot. A PNG is a run of
 * chunks after an 8-byte signature; the IDAT chunks hold the compressed
 * pixels, here one row of a filter byte and one pixel, which no filter changes
 * when there is nothing to its left or above it.
 */
async function pixel(page: Page, x: number, y: number) {
  const png = await page.screenshot({ clip: { x, y, width: 1, height: 1 } });
  const data: Buffer[] = [];
  for (let at = 8; at < png.length;) {
    const length = png.readUInt32BE(at);
    if (png.toString("ascii", at + 4, at + 8) === "IDAT") {
      data.push(png.subarray(at + 8, at + 8 + length));
    }
    at += 12 + length;
  }
  const [r, g, b] = inflateSync(Buffer.concat(data)).subarray(1, 4);
  return `rgb(${r}, ${g}, ${b})`;
}

async function open(page: Page, path: string) {
  await page.goto(path);
  await expect(page.getByRole("banner").first()).toBeVisible();
  return page.evaluate(() => ({
    gutter: window.innerWidth - document.documentElement.clientWidth,
    scrolls: document.documentElement.scrollHeight > window.innerHeight,
  }));
}

/**
 * Headless Chromium hides scrollbars unless told not to, so these tests open
 * their own browser that shows them, as a desktop browser with a mouse does.
 */
test.describe("with a mouse", () => {
  test.beforeEach(({}, info) => {
    test.skip(
      info.project.name !== "laptop",
      "Scrollbars are styled for a mouse or trackpad; the phone and tablet sizes emulate touch.",
    );
  });

  async function withScrollbars(
    launch: (options: object) => Promise<Browser>,
    run: (page: Page) => Promise<void>,
  ) {
    const use = test.info().project.use;
    const browser = await launch({
      ...use.launchOptions,
      ignoreDefaultArgs: ["--hide-scrollbars"],
    });
    try {
      const context = await browser.newContext({
        baseURL: use.baseURL,
        storageState: use.storageState,
        viewport: use.viewport,
        extraHTTPHeaders: use.extraHTTPHeaders,
      });
      await run(await context.newPage());
    } finally {
      await browser.close();
    }
  }

  test("the page keeps room for its scrollbar, so it never shifts sideways", async ({
    playwright,
  }) => {
    await withScrollbars(
      (o) => playwright.chromium.launch(o),
      async (page) => {
        const short = await open(page, SHORT_PAGE);
        const long = await open(page, LONG_PAGE);
        expect(short.scrolls).toBe(false);
        expect(long.scrolls).toBe(true);
        expect(short.gutter).toBe(BAR);
        expect(long.gutter).toBe(BAR);
      },
    );
  });

  test("scrolling areas inside a page have the same thin scrollbar", async ({ playwright }) => {
    await withScrollbars(
      (o) => playwright.chromium.launch(o),
      async (page) => {
        await open(page, LONG_PAGE);
        const sizes = await page.evaluate(() => {
          const box = document.createElement("div");
          box.style.cssText = "overflow:auto;width:200px;height:120px";
          const inner = document.createElement("div");
          inner.style.cssText = "width:2000px;height:2000px";
          box.append(inner);
          document.querySelector("main")!.append(box);
          return {
            vertical: box.offsetWidth - box.clientWidth,
            horizontal: box.offsetHeight - box.clientHeight,
          };
        });
        expect(sizes).toEqual({ vertical: BAR, horizontal: BAR });
      },
    );
  });

  test("the thumb is a square, quiet grey that brightens under the pointer, in both themes", async ({
    playwright,
  }) => {
    await withScrollbars(
      (o) => playwright.chromium.launch(o),
      async (page) => {
        await open(page, LONG_PAGE);
        const right = page.viewportSize()!.width - 1;
        for (const [theme, colour] of Object.entries(THUMB)) {
          await page.evaluate(
            (dark) => document.documentElement.classList.toggle("dark", dark),
            theme === "dark",
          );
          await page.mouse.move(10, 300);
          // At the top of the page the thumb starts at the top of the screen;
          // its very corner is the thumb's colour only if the corner is square.
          await expect.poll(() => pixel(page, right, 0), { message: theme }).toBe(colour.rest);
          await expect.poll(() => pixel(page, right - 4, 20), { message: theme }).toBe(colour.rest);
          await page.mouse.move(right - 4, 20);
          await expect
            .poll(() => pixel(page, right - 4, 20), { message: theme })
            .toBe(colour.hover);
        }
      },
    );
  });
});
