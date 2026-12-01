import { defineConfig, devices } from "@playwright/test";
import { STORAGE_STATE } from "./tests/e2e/paths";

/**
 * Smoke tests at the three sizes Axiom must work beautifully on.
 *
 * Locally and in CI they run against `next start` and a disposable Postgres
 * (DATABASE_URL), starting with the real first-time setup (SETUP_TOKEN).
 * To test a Vercel preview, set BASE_URL to the preview URL and
 * VERCEL_AUTOMATION_BYPASS_SECRET so the requests pass deployment protection.
 */
const baseURL = process.env.BASE_URL ?? "http://localhost:3000";
const bypass = process.env.VERCEL_AUTOMATION_BYPASS_SECRET;
const channel = process.env.PW_CHANNEL;

const signedIn = { storageState: STORAGE_STATE };

export default defineConfig({
  testDir: "tests/e2e",
  globalSetup: "./tests/e2e/global-setup.ts",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: {
    baseURL,
    trace: "retain-on-failure",
    extraHTTPHeaders: bypass
      ? { "x-vercel-protection-bypass": bypass, "x-vercel-set-bypass-cookie": "true" }
      : undefined,
    ...(channel ? { channel } : {}),
  },
  projects: [
    {
      name: "setup",
      testMatch: /auth\.setup\.ts/,
      use: { ...devices["Desktop Chrome"], ...(channel ? { channel } : {}) },
    },
    {
      name: "phone",
      dependencies: ["setup"],
      use: {
        ...signedIn,
        ...devices["Pixel 7"],
        viewport: { width: 375, height: 812 },
        ...(channel ? { channel } : {}),
      },
    },
    {
      name: "tablet",
      dependencies: ["setup"],
      use: {
        ...signedIn,
        ...devices["Desktop Chrome"],
        viewport: { width: 768, height: 1024 },
        hasTouch: true,
        ...(channel ? { channel } : {}),
      },
    },
    {
      name: "laptop",
      dependencies: ["setup"],
      use: {
        ...signedIn,
        ...devices["Desktop Chrome"],
        viewport: { width: 1440, height: 900 },
        ...(channel ? { channel } : {}),
      },
    },
  ],
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: "npm run start",
        url: "http://localhost:3000/api/health",
        reuseExistingServer: !process.env.CI,
        timeout: 60_000,
      },
});
