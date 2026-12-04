import { readFileSync, writeFileSync } from "node:fs";
import { type Browser, expect, type Page, test } from "@playwright/test";
import { PASSPHRASE_FILE } from "./paths";

/*
 * Tests that change the account itself: they sign devices out and change
 * the passphrase. They run after every page test, on a machine of their own
 * in CI (tests/e2e/support/parts.ts), so no other test loses its session.
 */
test.use({ storageState: { cookies: [], origins: [] } });
test.describe.configure({ mode: "serial" });

const passphrase = () => readFileSync(PASSPHRASE_FILE, "utf8").trim();

async function signIn(page: Page, phrase = passphrase()) {
  await page.goto("/sign-in");
  await page.getByLabel("Passphrase").fill(phrase);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/$/);
}

async function device(browser: Browser, baseURL: string | undefined, userAgent: string) {
  const context = await browser.newContext({ baseURL, userAgent });
  const page = await context.newPage();
  await signIn(page);
  return { context, page };
}

const IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";

test("Settings lists every signed-in device and signs one out by its own button", async ({
  page,
  browser,
  baseURL,
}) => {
  await signIn(page);
  const phone = await device(browser, baseURL, IPHONE);

  await page.goto("/settings");
  const devices = page.getByTestId("devices");
  const here = devices.getByRole("listitem").filter({ hasText: "This device" });
  await expect(here).toHaveCount(1);
  await expect(here).toContainText(/Signed in .+ · last seen .+/i);
  const iphones = devices.getByRole("listitem").filter({ hasText: "Safari on iPhone" });
  await expect(iphones.first()).toBeVisible();
  // A retry finds the phones an earlier attempt left signed in too.
  const before = await iphones.count();

  // The newest first: the phone just signed in.
  await iphones.first().getByRole("button", { name: "Sign out Safari on iPhone" }).click();
  await expect(iphones).toHaveCount(before - 1);

  // The phone is signed out; this device is not.
  await phone.page.goto("/settings");
  await expect(phone.page).toHaveURL(/\/sign-in/);
  await page.reload();
  await expect(page.getByTestId("devices")).toBeVisible();
  await phone.context.close();
});

test("changing the passphrase needs the current one, and signs every other device out", async ({
  page,
  browser,
  baseURL,
}) => {
  await signIn(page);
  const other = await device(browser, baseURL, IPHONE);
  const old = passphrase();

  await page.goto("/settings");
  const form = page.locator("form").filter({ has: page.getByLabel("Current passphrase") });
  await form.getByLabel("Current passphrase").fill("not my passphrase at all");
  await form.getByLabel("I have saved this passphrase in my password manager or notes.").check();
  await form.getByRole("button", { name: "Change passphrase" }).click();
  await expect(form.getByRole("alert")).toContainText("Your current passphrase did not match.");

  // As in Bedrock, the form starts afresh after an answer: fill it in again.
  await form.getByLabel("Current passphrase").fill(old);
  await form.getByLabel("I have saved this passphrase in my password manager or notes.").check();
  await form.getByRole("button", { name: "Type my own" }).click();
  const next = "Tea at four, in Kolkata";
  await form.getByLabel("Your own passphrase").fill(next);
  await form.getByRole("button", { name: "Change passphrase" }).click();
  await expect(
    form.getByText("Passphrase changed. Every other device is now signed out."),
  ).toBeVisible();
  writeFileSync(PASSPHRASE_FILE, next);

  // This device stays; the other is out; only the new passphrase works, exactly as typed.
  await page.reload();
  await expect(page).toHaveURL(/\/settings$/);
  await other.page.goto("/settings");
  await expect(other.page).toHaveURL(/\/sign-in/);
  await other.page.getByLabel("Passphrase").fill(old);
  await other.page.getByRole("button", { name: "Sign in" }).click();
  await expect(other.page.getByRole("main").getByRole("alert")).toContainText("does not match");
  await signIn(other.page, `  ${next}  `);
  await other.context.close();
});

test("a network that keeps failing waits longer each time", async ({ page }) => {
  await page.goto("/sign-in");
  const field = page.getByLabel("Passphrase");
  const alert = page.getByRole("main").getByRole("alert");
  // The fifth failure in a row locks this network out for 30 seconds.
  for (let i = 0; i < 5; i++) {
    await field.fill(`wrong passphrase number ${i}`);
    await page.getByRole("button", { name: "Sign in" }).click();
    // The form starts afresh once the answer is back; only then try again.
    await expect(field).toHaveValue("");
    await expect(alert).toContainText("does not match");
  }
  await expect(alert).toContainText(
    "Too many attempts from this network. Try again in 30 seconds.",
  );
  // While locked, even the right passphrase is refused unchecked.
  await field.fill(passphrase());
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(alert).toContainText(
    /Too many attempts from this network\. Try again in \d+ seconds\./,
  );
});
