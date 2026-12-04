import { expect, test, type Locator, type Page } from "@playwright/test";

/**
 * No focus indicators anywhere, as Arnav asked, checked as Bedrock checks
 * (its tests/e2e/focus.spec.ts): moving through a page with the keyboard
 * draws no ring around anything, and nothing a control shows changes when
 * it takes focus. Keyboard use itself still works.
 */

const LOOK = [
  "outlineStyle",
  "outlineWidth",
  "borderTopColor",
  "backgroundColor",
  "backgroundSize",
  "color",
  "boxShadow",
] as const;

async function look(target: Locator) {
  return target.evaluate(
    (node, props) =>
      Object.fromEntries(
        props.map((p) => [p, getComputedStyle(node)[p as keyof CSSStyleDeclaration]]),
      ),
    [...LOOK],
  );
}

/** Tabs through the page and returns the outline of each element focused. */
async function outlinesWhileTabbing(page: Page, steps: number) {
  const seen: { tag: string; outline: string }[] = [];
  for (let i = 0; i < steps; i++) {
    await page.keyboard.press("Tab");
    seen.push(
      await page.evaluate(() => {
        const node = document.activeElement as HTMLElement;
        const style = getComputedStyle(node);
        return {
          tag: `${node.tagName.toLowerCase()} ${node.textContent?.trim().slice(0, 30) ?? ""}`,
          outline: `${style.outlineStyle} ${style.outlineWidth}`,
        };
      }),
    );
  }
  return seen;
}

for (const path of ["/", "/map", "/portfolio", "/settings", "/lessons/f1.counting"]) {
  test(`${path} draws no focus ring anywhere while tabbing`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const seen = await outlinesWhileTabbing(page, 12);
    expect(seen.filter((s) => !s.outline.startsWith("none"))).toEqual([]);
  });
}

test("controls look the same focused as at rest", async ({ page }) => {
  await page.goto("/settings");
  const controls = [
    page.getByRole("radio", { name: "Light" }),
    page.getByRole("button", { name: "Sign out everywhere" }),
    page.getByLabel("Current passphrase"),
  ];
  for (const control of controls) {
    // Away from the pointer, so hover plays no part.
    await page.mouse.move(0, 0);
    const before = await look(control);
    await control.evaluate((node) =>
      (node as HTMLElement).focus({ focusVisible: true } as FocusOptions),
    );
    await expect(control).toBeFocused();
    // Past any 150 ms transition a focus style would start.
    await page.waitForTimeout(250);
    expect(await look(control)).toEqual(before);
    await control.blur();
  }
});
