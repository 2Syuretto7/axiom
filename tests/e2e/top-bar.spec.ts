import { expect, test, type Page } from "@playwright/test";

/**
 * The bar at the top of every page is the only navigation: the wordmark, then
 * Map, Portfolio, Settings and Search as text links in one row, or Search and
 * a Menu that drops down from the bar on a phone. There is no sidebar. The bar
 * stays where it is while the page scrolls beneath it, at every size, and
 * nothing on the page covers it.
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

const LINKS = ["Map", "Portfolio", "Settings"];

/** Which top bar link is the current section on each page; none on the rest. */
const CURRENT: Record<string, string | undefined> = {
  "/map": "Map",
  "/map/f1.counting": "Map",
  "/settings": "Settings",
  "/portfolio": "Portfolio",
};

for (const path of PAGES) {
  test(`every page is on the top bar, and nothing is beside the page, on ${path}`, async ({
    page,
  }) => {
    await page.goto(path);
    const bar = page.getByRole("banner");
    const wordmark = bar.getByRole("link", { name: "Axiom" });
    await expect(wordmark).toHaveAttribute("href", "/");
    const width = page.viewportSize()!.width;

    if (width >= 768) {
      // One row: the wordmark, then the links and Search, all on the bar's centre line.
      const nav = bar.getByRole("navigation", { name: "Main" });
      const items = [
        ...LINKS.map((name) => nav.getByRole("link", { name, exact: true })),
        nav.getByRole("button", { name: "Search" }),
      ];
      const barBox = (await bar.boundingBox())!;
      let right = (await wordmark.boundingBox())!.x;
      for (const item of items) {
        await expect(item).toBeVisible();
        const box = (await item.boundingBox())!;
        expect(box.x, "the links run left to right").toBeGreaterThan(right);
        right = box.x;
        expect(Math.abs(box.y + box.height / 2 - (barBox.y + barBox.height / 2))).toBeLessThan(2);
      }
      for (const name of LINKS) {
        const link = nav.getByRole("link", { name, exact: true });
        if (CURRENT[path] === name) await expect(link).toHaveAttribute("aria-current", "page");
        else await expect(link).not.toHaveAttribute("aria-current", "page");
      }
      await expect(bar.getByRole("button", { name: "Menu" })).toBeHidden();
    } else {
      await expect(bar.getByRole("button", { name: "Search" })).toBeVisible();
      await expect(bar.getByRole("button", { name: "Menu" })).toBeVisible();
      for (const name of LINKS) {
        await expect(bar.getByRole("link", { name, exact: true })).toBeHidden();
      }
    }

    // No sidebar: every list of links is in the top bar, and the page starts at
    // the wordmark's left edge with nothing beside it.
    const navs = page.getByRole("navigation");
    for (let i = 0; i < (await navs.count()); i++) {
      const inBar = await navs.nth(i).evaluate((el) => !!el.closest("header"));
      expect(inBar, "a list of links outside the top bar").toBe(true);
    }
    await expect(page.locator("main")).toHaveCount(1);
    const main = (await page.locator("main").boundingBox())!;
    expect(Math.abs(main.x - (await wordmark.boundingBox())!.x)).toBeLessThan(1);
  });
}

test.describe("top bar", () => {
  test("drops the menu down from the bar on a phone, and Escape closes it", async ({ page }) => {
    const width = page.viewportSize()!.width;
    test.skip(width >= 768, "Wider screens show every link in the bar");
    await page.goto("/map");
    const open = page.getByRole("banner").getByRole("button", { name: "Menu" });
    await expect(open).toHaveAttribute("aria-expanded", "false");
    await open.click();
    const menu = page.getByRole("dialog", { name: "Menu" });
    await expect(menu).toBeVisible();
    await expect(open).toHaveAttribute("aria-expanded", "true");

    // It hangs from the top of the screen across its full width: not a drawer from the side.
    // (It drops in over a moment, so wait for it to settle.)
    await expect.poll(async () => (await menu.boundingBox())!.y).toBe(0);
    const box = (await menu.boundingBox())!;
    expect(box.x).toBe(0);
    expect(box.width).toBe(width);
    const links = menu.getByRole("navigation", { name: "Main" }).getByRole("link");
    await expect(links).toHaveCount(4);
    for (const [i, name] of ["Learn", "Map", "Portfolio", "Settings"].entries()) {
      await expect(links.nth(i)).toContainText(name);
    }
    await expect(links.nth(1)).toHaveAttribute("aria-current", "page");

    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await expect(open).toBeFocused();

    await open.click();
    await menu.getByRole("button", { name: "Close", exact: true }).click();
    await expect(menu).toBeHidden();

    await open.click();
    await menu.getByRole("link", { name: /^Settings/ }).click();
    await expect(page).toHaveURL(/\/settings$/);
    await expect(page.getByRole("dialog", { name: "Menu" })).toBeHidden();
  });

  test("goes to each page from the bar", async ({ page }) => {
    const width = page.viewportSize()!.width;
    test.skip(width < 768, "Phones reach the pages through the menu, tested above");
    await page.goto("/lessons/f1.counting");
    const nav = page.getByRole("banner").getByRole("navigation", { name: "Main" });
    for (const [name, url] of [
      ["Map", /\/map$/],
      ["Portfolio", /\/portfolio$/],
      ["Settings", /\/settings$/],
    ] as const) {
      await nav.getByRole("link", { name, exact: true }).click();
      await expect(page).toHaveURL(url);
      await expect(nav.getByRole("link", { name, exact: true })).toHaveAttribute(
        "aria-current",
        "page",
      );
    }
    await page.getByRole("banner").getByRole("link", { name: "Axiom" }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  test("finds an idea from the search, by keyboard", async ({ page }) => {
    await page.goto("/map");
    await page.getByRole("banner").getByRole("button", { name: "Search" }).click();
    const dialog = page.getByRole("dialog", { name: "Search" });
    const input = dialog.getByRole("combobox", { name: "Search for a page, lesson or concept" });
    await expect(input).toBeFocused();
    await input.fill("counting");
    const concept = dialog
      .getByRole("group", { name: "Concepts" })
      .getByRole("option", { name: /Counting/ });
    await expect(concept).toBeVisible();
    // Down through the results until the concept is the one chosen, then Enter.
    for (let i = 0; i < 6 && (await concept.getAttribute("aria-selected")) !== "true"; i++) {
      await page.keyboard.press("ArrowDown");
    }
    await expect(concept).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/map\/f1\.counting$/);
    await expect(dialog).toBeHidden();
  });

  for (const path of ["/settings", "/lessons/f1.counting"]) {
    test(`opens the search with Ctrl K and closes it with Escape on ${path}`, async ({ page }) => {
      await page.goto(path);
      const dialog = page.getByRole("dialog", { name: "Search" });
      // The shortcut listens once the page is interactive, so try until it has.
      await expect(async () => {
        await page.keyboard.press("Control+k");
        await expect(dialog).toBeVisible({ timeout: 500 });
      }).toPass();
      await dialog.getByRole("combobox").fill("zzzz");
      await expect(dialog.getByRole("status")).toContainText("Nothing");
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
    });
  }
});
