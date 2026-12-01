import { readdirSync, readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { parse } from "yaml";

/**
 * The concept map, its concept pages, and the app shell around them, at each
 * of the three sizes. These are the visual tests: they measure the drawn
 * page (overlaps, edges, clipped words) rather than compare pixels, and they
 * attach a full-page screenshot to the report for a person to look at.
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
// A map draws arrows only between its own batch's ideas; what an idea needs
// from an earlier batch is listed on its own page and in the list.
const requires = graphs.flatMap((g) => {
  const own = new Set(g.concepts.map((c) => c.id));
  return g.edges.filter((e) => e.type === "requires" && own.has(e.from) && own.has(e.to));
});

async function noHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow, "page scrolls sideways").toBeLessThanOrEqual(0);
}

async function openMap(page: Page) {
  await page.goto("/map");
  await expect(page.getByRole("heading", { level: 1, name: "Concept map" })).toBeVisible();
  await expect(page.locator(".map-node[data-concept]")).toHaveCount(concepts.length);
  // The arrows are drawn once the concepts have their places.
  await expect(page.locator("[data-edge]")).toHaveCount(requires.length);
}

test.describe("concept map", () => {
  test("draws every idea once, inside the map, with no two overlapping", async ({ page }, info) => {
    await openMap(page);
    await noHorizontalOverflow(page);
    const boxes = await page.locator(".map-node[data-concept]").evaluateAll((els) =>
      els.map((el) => {
        const r = el.getBoundingClientRect();
        const frame = el.closest(".map-frame")!.getBoundingClientRect();
        return {
          id: el.getAttribute("data-concept")!,
          x: r.left,
          y: r.top + scrollY,
          w: r.width,
          h: r.height,
          left: frame.left,
          right: frame.right,
        };
      }),
    );
    expect(new Set(boxes.map((b) => b.id))).toEqual(new Set(title.keys()));
    for (const b of boxes) {
      expect(b.x, `${b.id} starts inside its map`).toBeGreaterThanOrEqual(b.left - 0.5);
      expect(b.x + b.w, `${b.id} ends inside its map`).toBeLessThanOrEqual(b.right + 0.5);
      // Big enough to tap.
      expect(b.h).toBeGreaterThanOrEqual(44);
      expect(b.w).toBeGreaterThanOrEqual(44);
    }
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const [a, b] = [boxes[i], boxes[j]];
        const apart =
          a.x + a.w <= b.x + 0.5 ||
          b.x + b.w <= a.x + 0.5 ||
          a.y + a.h <= b.y + 0.5 ||
          b.y + b.h <= a.y + 0.5;
        expect(apart, `${a.id} overlaps ${b.id}`).toBe(true);
      }
    }
    await info.attach("concept map", {
      body: await page.screenshot({ fullPage: true }),
      contentType: "image/png",
    });
  });

  test("draws one arrow for each prerequisite, and nothing else", async ({ page }) => {
    await openMap(page);
    const drawn = await page
      .locator("[data-edge]")
      .evaluateAll((els) => els.map((el) => el.getAttribute("data-edge")!));
    expect(drawn.sort()).toEqual(requires.map((e) => `${e.from}>${e.to}`).sort());
    // Every arrow stays inside the drawing.
    const outside = await page.getByTestId("map-edges").evaluateAll((svgs) =>
      svgs.flatMap((svg) => {
        const box = svg.getBoundingClientRect();
        return Array.from(svg.querySelectorAll("path[data-edge]"))
          .map((p) => ({ id: p.getAttribute("data-edge"), r: p.getBoundingClientRect() }))
          .filter(
            ({ r }) =>
              r.left < box.left - 1 ||
              r.right > box.right + 1 ||
              r.top < box.top - 1 ||
              r.bottom > box.bottom + 1,
          )
          .map(({ id }) => id);
      }),
    );
    expect(outside).toEqual([]);
  });

  test("never breaks a word in a title except between syllables", async ({ page }) => {
    await openMap(page);
    const broken = await page.locator("[data-map-title]").evaluateAll((els) => {
      const bad: string[] = [];
      for (const el of els) {
        const text = el.firstChild;
        if (!text || text.nodeType !== Node.TEXT_NODE) continue;
        const s = text.textContent ?? "";
        // Each piece between spaces and soft hyphens must sit on one line: its first
        // and last letters on the same line. (The last box of a letter is used,
        // because a letter after a soft hyphen that broke also reports the
        // hyphen's box at the end of the line before.)
        const lineOf = (i: number) => {
          const range = document.createRange();
          range.setStart(text, i);
          range.setEnd(text, i + 1);
          const boxes = range.getClientRects();
          return Math.round(boxes[boxes.length - 1].top);
        };
        const re = /[^\s\u00AD]+/g;
        for (let m = re.exec(s); m; m = re.exec(s)) {
          if (lineOf(m.index) !== lineOf(m.index + m[0].length - 1)) bad.push(m[0]);
        }
        if (el.scrollWidth > el.clientWidth + 1) bad.push(`${s} (clipped)`);
      }
      return bad;
    });
    expect(broken).toEqual([]);
  });

  test("names each idea and its status, and lists them all for reading", async ({ page }) => {
    await openMap(page);
    const counting = page.locator('.map-node[data-concept="f1.counting"]');
    await expect(counting).toHaveAccessibleName(
      /^Counting, (mastered|review due|learning|ready to learn)$/,
    );
    for (const g of graphs) {
      const batch = page.getByRole("region", { name: g.batch.title, exact: true });
      await expect(batch.getByRole("figure")).toContainText(`${g.concepts.length} ideas`);
      const list = batch.getByTestId("concept-list").first();
      for (const c of g.concepts) await expect(list).toContainText(c.title);
    }
    await expect(page.getByTestId("map-totals")).toContainText(`of ${concepts.length} mastered`);
    await expect(page.getByTestId("map-totals")).toContainText(`${graphs.length} batches`);
  });

  test("opens an idea's own page, with what it needs and what it opens", async ({ page }, info) => {
    await openMap(page);
    await page.locator('.map-node[data-concept="f1.counting"]').click();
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
      .getByRole("link", { name: "Concept map" })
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
    await expect(main.getByRole("link", { name: "Concept map" })).toHaveAttribute(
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
    await expect(drawer.getByRole("link", { name: "Concept map" })).toHaveAttribute(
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
