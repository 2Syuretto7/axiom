import { expect, type Locator, type Page } from "@playwright/test";

/** Opens a lesson at one of its visualisations, with helpers to drive it. */
export async function openViz(page: Page, lesson: string, kind: string) {
  await page.goto(`/lessons/${lesson}`);
  const figure = page.locator(`figure[data-viz="${kind}"]`);
  await figure.scrollIntoViewIfNeeded();
  await expect(figure).toBeVisible();
  const status = figure.getByTestId("viz-status");
  return {
    figure,
    status,
    button: (name: string) => figure.getByRole("button", { name, exact: true }),
    /** Presses a button until the status shows the verdict: the first press may land before hydration. */
    async press(name: string, verdict: string) {
      await expect(async () => {
        await figure.getByRole("button", { name, exact: true }).click();
        await expect(status).toHaveAttribute("data-verdict", verdict, { timeout: 500 });
      }).toPass();
    },
  };
}

export async function fitsAndDescribes(page: Page, figure: Locator) {
  await expect(figure.locator("figcaption")).not.toBeEmpty();
  const frame = (await figure.boundingBox())!;
  const width = page.viewportSize()!.width;
  expect(frame.x).toBeGreaterThanOrEqual(0);
  expect(frame.x + frame.width).toBeLessThanOrEqual(width + 0.5);
  // Nothing inside spills past the figure's edge.
  const spill = await figure.evaluate((f) => {
    const right = f.getBoundingClientRect().right;
    return Array.from(f.querySelectorAll("*"))
      .filter((el) => el.closest(".overflow-x-auto") === null)
      .map((el) => el.getBoundingClientRect().right - right)
      .filter((d) => d > 1).length;
  });
  expect(spill, "content wider than the figure").toBe(0);
  for (const b of await figure.getByRole("button").all()) {
    if (!(await b.isVisible())) continue;
    const box = (await b.boundingBox())!;
    expect(box.height, await b.innerText()).toBeGreaterThanOrEqual(40);
    expect(box.width, await b.innerText()).toBeGreaterThanOrEqual(40);
  }
}

/** Sorts every card into its bin, the first one wrongly, checks, then puts it right. */
export async function sortCards(
  page: Page,
  lesson: string,
  kind: string,
  cards: Array<[string, string]>,
) {
  const x = await openViz(page, lesson, kind);
  await fitsAndDescribes(page, x.figure);
  const pick = (text: string, bin: string) =>
    x.figure
      .getByRole("group", { name: `Sort: ${text}` })
      .getByRole("button", { name: bin, exact: true });
  const wrong = cards.find(([, bin]) => bin !== cards[0][1])![1];
  await expect(async () => {
    await pick(cards[0][0], wrong).click();
    await expect(pick(cards[0][0], wrong)).toHaveAttribute("aria-pressed", "true", {
      timeout: 500,
    });
  }).toPass();
  for (const [text, bin] of cards.slice(1)) await pick(text, bin).click();
  await x.button("Check").click();
  await expect(x.status).toHaveAttribute("data-verdict", "some-wrong");
  await pick(cards[0][0], cards[0][1]).click();
  await x.button("Check").click();
  await expect(x.status).toHaveAttribute("data-verdict", "all-right");
  await fitsAndDescribes(page, x.figure);
}
