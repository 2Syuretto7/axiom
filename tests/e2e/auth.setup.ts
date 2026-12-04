import { mkdirSync, writeFileSync } from "node:fs";
import { expect, test as setup } from "@playwright/test";
import { PASSPHRASE_FILE, STORAGE_STATE } from "./paths";

/**
 * Runs the real first-time setup once, taking the passphrase Axiom
 * suggests, and keeps the signed-in session for the other tests.
 */
setup("set up the learner", async ({ page }) => {
  const token = process.env.SETUP_TOKEN;
  if (!token) throw new Error("Set SETUP_TOKEN for the e2e tests.");
  await page.goto(`/setup?token=${encodeURIComponent(token)}`);
  const offered = page.getByTestId("generated-passphrase");
  await expect(offered).not.toHaveText("Making your passphrase");
  const passphrase = (await offered.textContent())?.trim() ?? "";
  expect(passphrase.split(" ")).toHaveLength(7);

  await page.getByLabel("I have saved this passphrase in my password manager or notes.").check();
  await page.getByRole("button", { name: "Create my passphrase" }).click();
  await expect(page).toHaveURL(/\/$/);

  mkdirSync("tests/e2e/.auth", { recursive: true });
  writeFileSync(PASSPHRASE_FILE, passphrase);
  await page.context().storageState({ path: STORAGE_STATE });
});
