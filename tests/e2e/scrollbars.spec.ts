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
const THUMB = { dark: "rgb(107, 107, 107)", light: "rgb(143, 143, 143)" };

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

  test("the thumb is square and takes the theme's colour", async ({ playwright }) => {
    await withScrollbars(
      (o) => playwright.chromium.launch(o),
      async (page) => {
        await open(page, LONG_PAGE);
        const thumb = () =>
          page.evaluate(() => {
            const s = getComputedStyle(document.documentElement, "::-webkit-scrollbar-thumb");
            return { colour: s.backgroundColor, corner: s.borderTopLeftRadius };
          });
        await page.evaluate(() => document.documentElement.classList.add("dark"));
        expect(await thumb()).toEqual({ colour: THUMB.dark, corner: "0px" });
        await page.evaluate(() => document.documentElement.classList.remove("dark"));
        expect(await thumb()).toEqual({ colour: THUMB.light, corner: "0px" });
      },
    );
  });
});
