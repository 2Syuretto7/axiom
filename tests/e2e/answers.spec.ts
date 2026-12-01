import { expect, test, type Locator, type Page } from "@playwright/test";

/** Focuses a maths field, waits until MathLive has the focus, and hides its keyboard. */
async function focusMath(page: Page, box: Locator) {
  const field = box.locator("math-field");
  await field.waitFor();
  await field.click();
  await expect(field).toBeFocused();
  // The on-screen keyboard can cover the Check button on a phone.
  await page.evaluate(() => {
    const w = window as unknown as { mathVirtualKeyboard?: { hide(): void } };
    w.mathVirtualKeyboard?.hide();
  });
  return field;
}

async function clearMath(page: Page, field: Locator) {
  await field.evaluate((el) => {
    (el as unknown as { value: string }).value = "";
  });
  await field.click();
  await expect(field).toBeFocused();
  await page.evaluate(() => {
    const w = window as unknown as { mathVirtualKeyboard?: { hide(): void } };
    w.mathVirtualKeyboard?.hide();
  });
}

async function check(box: Locator) {
  await box.getByRole("button", { name: "Check" }).click();
  return box.getByTestId("result");
}

test.describe("answer boxes", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/design#answers");
  });

  test("mark a fraction, and ask for lowest terms", async ({ page }) => {
    const box = page.getByTestId("sample-fraction");
    const field = await focusMath(page, box);
    await page.keyboard.type("24/10");
    await expect(field).toHaveJSProperty("value", "\\frac{24}{10}");
    await expect(await check(box)).toContainText("Not yet");
    await expect(box.getByTestId("result")).toContainText("lowest terms");
    await clearMath(page, field);
    await page.keyboard.type("12/5");
    await expect(await check(box)).toContainText("Correct");
  });

  test("ask for an expansion rather than the factored form", async ({ page }) => {
    const box = page.getByTestId("sample-expand");
    const field = await focusMath(page, box);
    await page.keyboard.type("(x+3)(x-2)");
    await expect(await check(box)).toContainText("no brackets left");
    await clearMath(page, field);
    await page.keyboard.type("x^2");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.type("+x-6");
    await expect(await check(box)).toContainText("Correct");
  });

  test("mark a choice", async ({ page }) => {
    const box = page.getByTestId("sample-statement");
    await box.getByText("Is it raining?").click();
    await expect(await check(box)).toContainText("Not yet");
    await box.getByText("There are five coins on the table.").click();
    await expect(await check(box)).toContainText("Correct");
  });

  test("mark a truth table row by row", async ({ page }) => {
    const box = page.getByTestId("sample-truth-table");
    for (let i = 1; i <= 4; i++) await box.getByRole("button", { name: `Row ${i}: true` }).click();
    await expect(await check(box)).toContainText("One row is wrong");
    await expect(box.getByText("Wrong", { exact: true })).toHaveCount(1);
    await box.getByRole("button", { name: "Row 2: false" }).click();
    await expect(await check(box)).toContainText("Correct");
  });

  test("mark validity with a counterexample row", async ({ page }) => {
    const box = page.getByTestId("sample-validity");
    await box.getByRole("button", { name: "The argument is: invalid" }).click();
    await box.getByRole("button", { name: "P: false" }).click();
    await box.getByRole("button", { name: "Q: true" }).click();
    await expect(await check(box)).toContainText("Correct");
  });

  test("check a Fitch proof and point at the failing line", async ({ page }) => {
    const box = page.getByTestId("sample-proof");
    // Lines 1 and 2 hold the premises; line 3 starts empty.
    await box.getByRole("button", { name: "Remove line 3" }).click();
    await box.getByRole("button", { name: "Open subproof" }).click();
    await box.getByLabel("Line 3 sentence").fill("P");
    await box.getByRole("button", { name: "Add line" }).click();
    await box.getByLabel("Line 4 sentence").fill("Q");
    await box.getByLabel("Line 4 rule").selectOption("→E");
    await box.getByLabel("Line 4 cites").fill("1, 3");
    await box.getByRole("button", { name: "Add line" }).click();
    await box.getByLabel("Line 5 sentence").fill("_|_");
    await expect(box.getByLabel("Line 5 sentence")).toHaveValue("⊥");
    await box.getByLabel("Line 5 rule").selectOption("¬E");
    await box.getByLabel("Line 5 cites").fill("4, 2");
    await box.getByRole("button", { name: "Close subproof" }).click();
    await box.getByLabel("Line 6 sentence").fill("~P");
    await box.getByLabel("Line 6 rule").selectOption("¬I");
    await box.getByLabel("Line 6 cites").fill("3-4");
    await expect(await check(box)).toContainText("Line 6");
    // The message sits under line 6 itself, as well as in the summary.
    await expect(
      box.locator("li").nth(5).getByText("cited from its assumption to its last line"),
    ).toBeVisible();
    await box.getByLabel("Line 6 cites").fill("3-5");
    await expect(await check(box)).toContainText("Correct");
  });

  test("preview written answers, with shortcuts inside formulas", async ({ page }) => {
    const editor = page.getByLabel("Your written answer");
    await editor.fill("");
    await editor.pressSequentially("If $P ->");
    await expect(editor).toHaveValue("If $P \\to ");
    await editor.pressSequentially("Q$ then **so** it is.");
    const preview = page.getByRole("region", { name: "Preview" });
    await expect(preview.locator(".katex")).toHaveCount(1);
    await expect(preview.locator("strong")).toHaveText("so");
  });
});

test.describe("maths keyboard on a phone", () => {
  test("opens when the field is tapped, and the page still fits", async ({ page, isMobile }) => {
    test.skip(!isMobile, "The on-screen keyboard is for touch screens");
    await page.goto("/design#answers");
    const field = page.getByTestId("sample-fraction").locator("math-field");
    await field.waitFor();
    await field.tap();
    await expect
      .poll(() =>
        page.evaluate(() => {
          const w = window as unknown as { mathVirtualKeyboard?: { visible: boolean } };
          return w.mathVirtualKeyboard?.visible;
        }),
      )
      .toBe(true);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    // Its keys follow the square-corner rule too.
    const radii = await page.evaluate(() =>
      Array.from(document.querySelectorAll(".ML__keyboard *"), (el) =>
        parseFloat(getComputedStyle(el).borderTopLeftRadius),
      ),
    );
    expect(Math.max(0, ...radii.filter(Number.isFinite))).toBeLessThanOrEqual(2);
  });
});
