import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

test("settings show the month's AI spending, with no cap", async ({ page }) => {
  await page.goto("/settings");
  await expect(page.getByRole("heading", { name: "AI spending" })).toBeVisible();
  await expect(page.getByText(/^USD \d+\.\d\d this month\. There is no cap\.$/)).toBeVisible();
  await expect(page.getByText("No cap", { exact: true })).toBeVisible();
  // No meter against a cap, and no stop to lift.
  await expect(page.getByRole("meter")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /lift the stop/i })).toHaveCount(0);
});

test("the theme can be dark, light, or match the device as it changes", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/settings");
  const html = page.locator("html");
  const theme = page.getByRole("radiogroup", { name: "Theme" });
  const chrome = page.locator('meta[name="theme-color"]');
  // Dark by default, whatever the device says.
  await expect(html).toHaveClass(/\bdark\b/);
  await expect(theme.getByRole("radio", { name: "Dark" })).toHaveAttribute("aria-checked", "true");

  await theme.getByRole("radio", { name: "Match device" }).click();
  await expect(html).not.toHaveClass(/\bdark\b/);
  await expect(chrome).toHaveAttribute("content", "#ffffff");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(html).toHaveClass(/\bdark\b/);
  await expect(chrome).toHaveAttribute("content", "#0d0d0d");

  // Remembered, and applied before the first paint.
  await page.emulateMedia({ colorScheme: "light" });
  await page.reload();
  await expect(html).not.toHaveClass(/\bdark\b/);
  await expect(theme.getByRole("radio", { name: "Match device" })).toHaveAttribute(
    "aria-checked",
    "true",
  );

  await theme.getByRole("radio", { name: "Light" }).click();
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(html).not.toHaveClass(/\bdark\b/);
  await theme.getByRole("radio", { name: "Dark" }).click();
  await expect(html).toHaveClass(/\bdark\b/);
});

test("Axiom can be added to a home screen and opens like an app", async ({
  page,
  playwright,
}, info) => {
  // Browsers fetch the manifest and icons without the session cookie.
  const request = await playwright.request.newContext({
    baseURL: info.project.use.baseURL,
    extraHTTPHeaders: info.project.use.extraHTTPHeaders,
  });
  await page.goto("/settings");
  await expect(page.getByTestId("install-app")).toContainText(/home screen|installed/);

  const link = page.locator('link[rel="manifest"]');
  await expect(link).toHaveCount(1);
  const manifest = await (await request.get((await link.getAttribute("href"))!)).json();
  expect(manifest).toMatchObject({
    name: "Axiom",
    start_url: "/",
    display: "standalone",
    background_color: "#0d0d0d",
  });
  for (const icon of manifest.icons as Array<{ src: string; sizes: string; type: string }>) {
    const res = await request.get(icon.src);
    expect(res.status(), icon.src).toBe(200);
    expect(res.headers()["content-type"]).toBe("image/png");
    const png = await res.body();
    // The PNG header holds the width and height, which must match the manifest.
    const [w, h] = [png.readUInt32BE(16), png.readUInt32BE(20)];
    expect(`${w}x${h}`).toBe(icon.sizes);
  }
  const apple = page.locator('link[rel="apple-touch-icon"]');
  await expect(apple).toHaveCount(1);
  expect((await request.get((await apple.getAttribute("href"))!)).status()).toBe(200);

  // The tab icon: the .ico for every browser and the SVG for those that take it, both the
  // files in app/ byte for byte.
  const tab = await page
    .locator('link[rel="icon"]')
    .evaluateAll((links) => links.map((l) => [l.getAttribute("href"), l.getAttribute("type")]));
  expect(tab.map(([href]) => href?.split("?")[0]).sort()).toEqual(["/favicon.ico", "/icon.svg"]);
  for (const [href, file, type] of [
    ["/favicon.ico", "app/favicon.ico", "image/x-icon"],
    ["/icon.svg", "app/icon.svg", "image/svg+xml"],
  ]) {
    const res = await request.get(tab.find(([h]) => h?.startsWith(href))![0]!);
    expect(res.status(), href).toBe(200);
    expect(res.headers()["content-type"]).toBe(type);
    expect((await res.body()).equals(readFileSync(file)), `${href} is ${file}`).toBe(true);
  }
  await expect(page.locator('meta[name="mobile-web-app-capable"]')).toHaveAttribute(
    "content",
    "yes",
  );
  await request.dispose();
});
