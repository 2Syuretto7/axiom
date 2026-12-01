import { readdirSync, readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { parse } from "yaml";

/**
 * The map, its concept pages, and the app shell around them, at each of the
 * three sizes. The map is a plain list of every idea, by batch, in the order
 * the ideas are taught; a full-page screenshot is attached to the report for a
 * person to look at.
 */

type Graph = {
  batch: { id: string; title: string };
  concepts: Array<{ id: string; title: string }>;
  edges: Array<{ from: string; to: string; type: string }>;
};
// Every batch is open in the tests, and each is drawn as a map of its own.
const graphs = readdirSync("content/graph")
  .filter((f) => f.endsWith(".yaml"))
  .sort()
  .map((f) => parse(readFileSync(`content/graph/${f}`, "utf8")) as Graph);
const concepts = graphs.flatMap((g) => g.concepts);
const title = new Map(concepts.map((c) => [c.id, c.title]));
const allRequires = graphs.flatMap((g) => g.edges.filter((e) => e.type === "requires"));

async function noHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow, "page scrolls sideways").toBeLessThanOrEqual(0);
}

async function openMap(page: Page) {
  await page.goto("/map");
  await expect(page.getByRole("heading", { level: 1, name: "Map", exact: true })).toBeVisible();
  // Rows stream in: wait until every one is in place on the page, not only sent.
  await expect(page.locator("[data-concept]").filter({ visible: true })).toHaveCount(
    concepts.length,
  );
}

test.describe("map", () => {
  test("lists every idea once, by batch, each after everything it needs", async ({
    page,
  }, info) => {
    await openMap(page);
    await noHorizontalOverflow(page);
    for (const g of graphs) {
      const batch = page.getByRole("region", { name: g.batch.title, exact: true });
      await expect(batch).toContainText(`${g.concepts.length} ideas`);
      const order = await batch
        .getByTestId("concept-list")
        .locator("[data-concept]")
        .evaluateAll((els) => els.map((el) => el.getAttribute("data-concept")!));
      expect(new Set(order)).toEqual(new Set(g.concepts.map((c) => c.id)));
      expect(order).toHaveLength(g.concepts.length);
      const own = new Set(order);
      for (const e of g.edges.filter(
        (x) => x.type === "requires" && own.has(x.from) && own.has(x.to),
      )) {
        expect(
          order.indexOf(e.from),
          `${e.from} comes before ${e.to}, which needs it`,
        ).toBeLessThan(order.indexOf(e.to));
      }
    }
    await info.attach("map", {
      body: await page.screenshot({ fullPage: true }),
      contentType: "image/png",
    });
  });

  test("names each idea and where you stand with it, in rows big enough to tap", async ({
    page,
  }) => {
    await openMap(page);
    const counting = page.locator('[data-concept="f1.counting"]');
    await expect(counting).toContainText("Counting");
    await expect(counting).toContainText(/Mastered|Review due|Learning|Ready/);
    const rows = await page
      .locator("[data-concept]")
      .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height));
    for (const h of rows) expect(h).toBeGreaterThanOrEqual(44);
    await expect(page.getByTestId("map-totals")).toContainText(`of ${concepts.length} mastered`);
    await expect(page.getByTestId("map-totals")).toContainText(`${graphs.length} batches`);
  });

  test("opens an idea's own page, with what it needs and what it opens", async ({ page }, info) => {
    await openMap(page);
    await page.locator('[data-concept="f1.counting"]').click();
    await expect(page).toHaveURL(/\/map\/f1\.counting$/);
    await expect(page.getByRole("heading", { level: 1, name: "Counting" })).toBeVisible();
    await noHorizontalOverflow(page);
    const opens = page.getByRole("region", { name: "Opens the way to" });
    for (const e of allRequires.filter((x) => x.from === "f1.counting")) {
      await expect(opens.getByRole("link", { name: new RegExp(title.get(e.to)!) })).toBeVisible();
    }
    await expect(page.getByRole("link", { name: "Open the lesson" })).toHaveAttribute(
      "href",
      "/lessons/f1.counting",
    );
    await info.attach("concept page", {
      body: await page.screenshot({ fullPage: true }),
      contentType: "image/png",
    });
    await page
      .getByRole("navigation", { name: "Breadcrumb" })
      .getByRole("link", { name: "Map", exact: true })
      .click();
    await expect(page).toHaveURL(/\/map$/);
  });

  test("says plainly when an idea does not exist", async ({ page }) => {
    // As for lessons, the shell may stream with status 200 first, so check what is shown.
    await page.goto("/map/f1.no-such-idea");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Nothing here.");
  });
});

test.describe("app shell", () => {
  test("shows the sidebar on a laptop and keeps it collapsed across visits", async ({
    page,
    isMobile,
  }) => {
    const width = page.viewportSize()!.width;
    test.skip(
      isMobile || width < 1024,
      "The sidebar is for wide screens; narrower ones use the menu",
    );
    await page.goto("/map");
    const main = page.getByRole("navigation", { name: "Main" });
    await expect(main.getByRole("link", { name: "Map", exact: true })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(page.getByRole("button", { name: "Open the menu" })).toBeHidden();

    const sidebar = page.locator("aside").first();
    const wide = (await sidebar.boundingBox())!.width;
    expect(wide).toBeGreaterThan(200);
    await page.getByRole("button", { name: "Collapse the sidebar" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-sidebar", "collapsed");
    await expect.poll(async () => (await sidebar.boundingBox())!.width).toBeLessThan(80);
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-sidebar", "collapsed");
    // The links stay usable, by name, with only their icons showing.
    await expect(main.getByRole("link", { name: "Settings" })).toBeVisible();
    await page.getByRole("button", { name: "Expand the sidebar" }).click();
    await expect.poll(async () => (await sidebar.boundingBox())!.width).toBeGreaterThan(200);
  });

  test("opens the menu as a drawer on narrower screens, and Escape closes it", async ({ page }) => {
    const width = page.viewportSize()!.width;
    test.skip(width >= 1024, "Wide screens show the sidebar instead");
    await page.goto("/map");
    const open = page.getByRole("button", { name: "Open the menu" });
    await open.click();
    const drawer = page.getByRole("dialog", { name: "Menu" });
    await expect(drawer).toBeVisible();
    await expect(drawer.getByRole("link", { name: "Map", exact: true })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
    await expect(open).toBeFocused();

    await open.click();
    await drawer.getByRole("link", { name: "Settings" }).click();
    await expect(page).toHaveURL(/\/settings$/);
    await expect(page.getByRole("dialog", { name: "Menu" })).toBeHidden();
  });

  test("finds an idea from the search, by keyboard", async ({ page }) => {
    await page.goto("/map");
    await page.getByRole("button", { name: /^Search/ }).click();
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

  test("opens the search with Ctrl K and closes it with Escape", async ({ page }) => {
    await page.goto("/settings");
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
});
