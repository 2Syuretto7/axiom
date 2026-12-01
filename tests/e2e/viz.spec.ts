import { expect, test, type Locator, type Page } from "@playwright/test";

/**
 * The matching explorer in the Counting lesson, used three ways at each size:
 * by tapping, by dragging, and from the keyboard.
 */

function explorer(page: Page) {
  const figure = page.locator('figure[data-viz="matching"]');
  return {
    figure,
    cup: (n: number) =>
      figure
        .getByRole("group", { name: "Cups" })
        .getByRole("button")
        .nth(n - 1),
    saucer: (n: number) =>
      figure
        .getByRole("group", { name: "Saucers" })
        .getByRole("button")
        .nth(n - 1),
    lines: figure.locator("[data-pair]"),
    verdict: figure.getByTestId("matching-verdict"),
    control: (name: string) => figure.getByRole("button", { name, exact: true }),
  };
}

async function open(page: Page) {
  await page.goto("/lessons/f1.counting");
  const x = explorer(page);
  await x.figure.scrollIntoViewIfNeeded();
  await expect(x.cup(1)).toBeVisible();
  // Hydrated once a control responds.
  await expect(x.control("Start again")).toBeDisabled();
  return x;
}

async function centre(l: Locator) {
  const b = (await l.boundingBox())!;
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
}

test.describe("matching explorer", () => {
  test("has a text description and controls big enough to tap", async ({ page }, info) => {
    const x = await open(page);
    await expect(x.figure.locator("figcaption")).toContainText("Nobody counts anything.");
    await expect(x.figure.getByRole("group", { name: "Cups" }).getByRole("button")).toHaveCount(4);
    await expect(x.figure.getByRole("group", { name: "Saucers" }).getByRole("button")).toHaveCount(
      5,
    );
    for (const b of await x.figure.getByRole("button").all()) {
      const box = (await b.boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(40);
      expect(box.width).toBeGreaterThanOrEqual(40);
    }
    const frame = (await x.figure.boundingBox())!;
    const width = page.viewportSize()!.width;
    expect(frame.x).toBeGreaterThanOrEqual(0);
    expect(frame.x + frame.width).toBeLessThanOrEqual(width);
    await info.attach("matching explorer", {
      body: await x.figure.screenshot(),
      contentType: "image/png",
    });
  });

  test("pairs a cup and a saucer by tapping one and then the other", async ({ page, hasTouch }) => {
    const x = await open(page);
    const press = (l: Locator) => (hasTouch ? l.tap() : l.click());
    await press(x.cup(1));
    await expect(x.cup(1)).toHaveAttribute("aria-pressed", "true");
    await press(x.saucer(2));
    await expect(x.cup(1)).toHaveAccessibleName("Cup 1, paired with saucer 2");
    await expect(x.saucer(2)).toHaveAccessibleName("Saucer 2, paired with cup 1");
    await expect(x.lines).toHaveCount(1);
    await expect(x.figure.getByRole("status")).toContainText("Cup 1 and saucer 2 are paired.");

    // Saucer first works too, and doing it again separates them.
    await press(x.saucer(2));
    await press(x.cup(1));
    await expect(x.cup(1)).toHaveAccessibleName("Cup 1, no partner");
    await expect(x.lines).toHaveCount(0);
  });

  test("pairs by dragging a cup onto a saucer", async ({ page }) => {
    const x = await open(page);
    const from = await centre(x.cup(3));
    const to = await centre(x.saucer(4));
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move((from.x + to.x) / 2, (from.y + to.y) / 2, { steps: 5 });
    await page.mouse.move(to.x, to.y, { steps: 5 });
    await page.mouse.up();
    await expect(x.cup(3)).toHaveAccessibleName("Cup 3, paired with saucer 4");
    await expect(x.lines).toHaveCount(1);
    // The drag did not also pick the cup up as a tap would.
    await expect(x.cup(3)).toHaveAttribute("aria-pressed", "false");
  });

  test("works from the keyboard, and says which row has more once one runs out", async ({
    page,
  }) => {
    const x = await open(page);
    await x.cup(2).focus();
    await page.keyboard.press("Enter");
    await expect(x.cup(2)).toHaveAttribute("aria-pressed", "true");
    await page.keyboard.press("Escape");
    await expect(x.cup(2)).toHaveAttribute("aria-pressed", "false");
    await page.keyboard.press("Space");
    await x.saucer(5).focus();
    await page.keyboard.press("Enter");
    await expect(x.cup(2)).toHaveAccessibleName("Cup 2, paired with saucer 5");

    await expect(x.verdict).toHaveAttribute("data-verdict", "unfinished");
    await x.control("Pair the rest").focus();
    await page.keyboard.press("Enter");
    await expect(x.lines).toHaveCount(4);
    await expect(x.verdict).toHaveAttribute("data-verdict", "more-bottom");
    await expect(x.verdict).toContainText("There are more saucers than cups.");

    await x.control("Add a cup").click();
    await expect(x.verdict).toHaveAttribute("data-verdict", "unfinished");
    await x.control("Pair the rest").click();
    await expect(x.verdict).toContainText("There are as many cups as saucers.");

    await x.control("Take away a saucer").click();
    await expect(x.verdict).toHaveAttribute("data-verdict", "more-top");
    await x.control("Start again").click();
    await expect(x.lines).toHaveCount(0);
  });

  test("draws each pairing line from its cup to its saucer", async ({ page }) => {
    const x = await open(page);
    await x.control("Pair the rest").click();
    await expect(x.lines).toHaveCount(4);
    for (let n = 1; n <= 4; n++) {
      const line = x.figure.locator(`[data-pair="${n - 1}-${n - 1}"]`);
      const cup = (await x.cup(n).boundingBox())!;
      const saucer = (await x.saucer(n).boundingBox())!;
      const svg = (await x.figure.getByTestId("matching-lines").boundingBox())!;
      const [x1, y1, x2, y2] = await line.evaluate((l) =>
        ["x1", "y1", "x2", "y2"].map((a) => Number(l.getAttribute(a))),
      );
      expect(Math.abs(svg.x + x1 - (cup.x + cup.width / 2))).toBeLessThan(1.5);
      expect(Math.abs(svg.y + y1 - (cup.y + cup.height))).toBeLessThan(1.5);
      expect(Math.abs(svg.x + x2 - (saucer.x + saucer.width / 2))).toBeLessThan(1.5);
      expect(Math.abs(svg.y + y2 - saucer.y)).toBeLessThan(1.5);
    }
  });
});
