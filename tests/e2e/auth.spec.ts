import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { PASSPHRASE_FILE } from "./paths";

// These tests start signed out.
test.use({ storageState: { cookies: [], origins: [] } });

const passphrase = () => readFileSync(PASSPHRASE_FILE, "utf8").trim();

test("pages send a signed-out visitor to sign in", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/sign-in$/);
  await page.goto("/settings");
  await expect(page).toHaveURL(/\/sign-in\?next=%2Fsettings$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Welcome back.");
});

test("a wrong passphrase is refused with a clear message", async ({ page }, info) => {
  test.skip(info.project.name !== "laptop", "Kept to one size so the rate limit is not reached.");
  await page.goto("/sign-in");
  await page.getByLabel("Passphrase").fill("wrong-words-entirely-here-and-there");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText("does not match");
  await expect(page).toHaveURL(/\/sign-in$/);
});

test("the passphrase signs in however it is pasted, and returns to the page asked for", async ({
  page,
}) => {
  await page.goto("/settings");
  const pasted = `  ${passphrase().toUpperCase().replaceAll(" ", "-")} `;
  await page.getByLabel("Passphrase").fill(pasted);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/settings$/);
  await expect(page.getByText(/Signed in on \d+ devices?\./)).toBeVisible();
});

test("signing out ends the session on this device", async ({ page, context }) => {
  await page.goto("/sign-in");
  await page.getByLabel("Passphrase").fill(passphrase());
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/$/);
  const cookies = await context.cookies();

  await page.goto("/settings");
  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await expect(page).toHaveURL(/\/sign-in$/);

  // The old cookie is dead even if someone kept a copy.
  await context.addCookies(cookies);
  await page.goto("/settings");
  await expect(page).toHaveURL(/\/sign-in/);
});

test("the setup link cannot be used twice or guessed", async ({ page }, info) => {
  test.skip(info.project.name !== "laptop", "Kept to one size so the throttle is not reached.");
  const saved = page.getByLabel("I have saved this passphrase in my password manager or notes.");
  await page.goto(`/setup?token=${encodeURIComponent(process.env.SETUP_TOKEN ?? "")}`);
  await saved.check();
  await page.getByRole("button", { name: "Create my passphrase" }).click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText("already set up");

  await page.goto("/setup?token=not-the-right-token-at-all-0123456789");
  await saved.check();
  await page.getByRole("button", { name: "Create my passphrase" }).click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText("not valid");
});

test("the setup page offers a passphrase, or a field for your own with a strength guide", async ({
  page,
}) => {
  await page.goto(`/setup?token=${encodeURIComponent(process.env.SETUP_TOKEN ?? "")}`);
  const offered = page.getByTestId("generated-passphrase");
  await expect(offered).not.toHaveText("Making your passphrase");
  const first = await offered.textContent();
  await page.getByRole("button", { name: "Another one" }).click();
  await expect(offered).not.toHaveText(first ?? "");

  await page.getByRole("button", { name: "Type my own" }).click();
  const own = page.getByLabel("Your own passphrase");
  await own.fill("short");
  await expect(page.getByTestId("passphrase-rule")).toHaveText("3 more characters needed");
  await own.fill("a passphrase of my own");
  await expect(page.getByTestId("passphrase-rule")).toHaveText("Ready to use");
  await expect(page.getByRole("meter", { name: "Passphrase strength guide" })).toBeVisible();
  await page.getByRole("button", { name: "Use the one Axiom made" }).click();
  await expect(offered).toBeVisible();
});

test("the setup page without its link says so", async ({ page }) => {
  await page.goto("/setup");
  await expect(page.getByText("This page needs the setup link you were given.")).toBeVisible();
});

test("the session cookie is HttpOnly and SameSite=Lax", async ({ page, context }) => {
  await page.goto("/sign-in");
  await page.getByLabel("Passphrase").fill(passphrase());
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/$/);
  const cookie = (await context.cookies()).find((c) => c.name.endsWith("axiom-session"));
  expect(cookie?.httpOnly).toBe(true);
  expect(cookie?.sameSite).toBe("Lax");
  expect(await page.evaluate(() => document.cookie)).not.toContain("axiom-session");
});
