import { expect, test } from "@playwright/test";

test("settings show the month's AI spending against the cap", async ({ page }) => {
  await page.goto("/settings");
  await expect(page.getByRole("heading", { name: "AI spending" })).toBeVisible();
  await expect(page.getByText(/^USD \d+\.\d\d this month, of a USD 30 soft cap\.$/)).toBeVisible();
  const meter = page.getByRole("meter", { name: "AI spending this month" });
  await expect(meter).toHaveAttribute("aria-valuemax", "30");
});
