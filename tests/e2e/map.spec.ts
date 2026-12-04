import { readdirSync, readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { parse } from "yaml";

/**
 * The map and its concept pages, at each of the three sizes. The map is a plain list of every idea, by batch, in the order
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
    await expect(counting).toContainText(/Mastered|Practised|Review due|Learning|Ready/);
    const rows = await page
      .locator("[data-concept]")
      .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height));
    for (const h of rows) expect(h).toBeGreaterThanOrEqual(44);
    await expect(page.getByTestId("map-totals")).toContainText(`of ${concepts.length} mastered`);
    await expect(page.getByTestId("map-totals")).toContainText(`${graphs.length} batches`);
    // Each batch lists its lessons, each with its state as an icon and a word.
    const lesson = page.getByTestId("lesson-list").locator('[data-lesson="f1.counting"]');
    await expect(lesson).toContainText("Counting");
    await expect(lesson).toContainText(/Incomplete|Complete|Mastered/);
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
    // Its five stages, in order; no stage capstone is written yet.
    const stages = page.getByTestId("stages");
    await expect(stages.locator("[data-stage]")).toHaveCount(5);
    for (const [i, name] of ["Theory", "Practice", "Recall", "Mini-capstone", "Capstone"].entries())
      await expect(stages.locator("[data-stage]").nth(i)).toContainText(name);
    await expect(stages.locator('[data-stage="capstone"]')).toContainText("Not written yet");
    await info.attach("concept page", {
      body: await page.screenshot({ fullPage: true }),
      contentType: "image/png",
    });
    // Back to the map from the top bar, where Map is marked as the section shown.
    const width = page.viewportSize()!.width;
    if (width < 768) {
      await page.getByRole("banner").getByRole("button", { name: "Menu" }).click();
      await page.getByRole("dialog", { name: "Menu" }).getByRole("link", { name: /^Map/ }).click();
    } else {
      const map = page.getByRole("banner").getByRole("link", { name: "Map", exact: true });
      await expect(map).toHaveAttribute("aria-current", "page");
      await map.click();
    }
    await expect(page).toHaveURL(/\/map$/);
  });

  test("says plainly when an idea does not exist", async ({ page }) => {
    // As for lessons, the shell may stream with status 200 first, so check what is shown.
    await page.goto("/map/f1.no-such-idea");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Nothing here.");
  });
});
