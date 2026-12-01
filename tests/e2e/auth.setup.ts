import { mkdirSync, writeFileSync } from "node:fs";
import { expect, test as setup } from "@playwright/test";
import { PASSPHRASE_FILE, STORAGE_STATE } from "./paths";

/** Runs the real first-time setup once, and keeps the signed-in session for the other tests. */
setup("set up the learner", async ({ page }) => {
  const token = process.env.SETUP_TOKEN;
  if (!token) throw new Error("Set SETUP_TOKEN for the e2e tests.");
  await page.goto(`/setup?token=${encodeURIComponent(token)}`);
  await page.getByRole("button", { name: "Create my passphrase" }).click();
  const passphrase = (await page.getByTestId("passphrase").textContent())?.trim() ?? "";
  expect(passphrase.split("-").length).toBeGreaterThanOrEqual(6);

  mkdirSync("tests/e2e/.auth", { recursive: true });
  writeFileSync(PASSPHRASE_FILE, passphrase);
  await page.getByRole("link", { name: "Continue to Axiom" }).click();
  await expect(page).toHaveURL(/\/$/);
  await page.context().storageState({ path: STORAGE_STATE });
});
