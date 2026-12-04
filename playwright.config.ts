import { defineConfig, devices } from "@playwright/test";
import { STORAGE_STATE, TEST_CRON_SECRET } from "./tests/e2e/paths";
import { forPart, partFor } from "./tests/e2e/support/parts";

/**
 * Smoke tests at the three sizes Axiom must work beautifully on.
 *
 * Locally and in CI they run against `next start` and a disposable Postgres
 * (DATABASE_URL), starting with the real first-time setup (SETUP_TOKEN). CI
 * divides them between machines, each with its own Postgres
 * (tests/e2e/support/parts.ts).
 * To test a Vercel preview, set BASE_URL to the preview URL and
 * VERCEL_AUTOMATION_BYPASS_SECRET so the requests pass deployment protection:
 * only the signed-out preview checks run, as the preview's learner is
 * Arnav's own.
 *
 * Locally the AI is a stand-in (tests/support/mock-anthropic.mjs) that marks
 * written answers as their anchors are marked; a preview uses the real API.
 */
const MOCK_AI_PORT = 4010;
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
  projects: forPart(
    [
      {
        name: "preview",
        testMatch: /preview\.spec\.ts/,
        use: { ...devices["Desktop Chrome"], ...(channel ? { channel } : {}) },
      },
      {
        name: "setup",
        testMatch: /auth\.setup\.ts/,
        use: { ...devices["Desktop Chrome"], ...(channel ? { channel } : {}) },
      },
      {
        // Axiom as a new learner meets it, measured against its style snapshot
        // before any other page test has learnt anything (tests/e2e/fresh.spec.ts).
        name: "fresh",
        dependencies: ["setup"],
        testMatch: /fresh\.spec\.ts/,
        use: { ...devices["Desktop Chrome"], ...(channel ? { channel } : {}) },
      },
      {
        name: "phone",
        dependencies: ["fresh"],
        testIgnore: /(preview|account|fresh)\.spec\.ts/,
        use: {
          ...signedIn,
          ...devices["Pixel 7"],
          viewport: { width: 375, height: 812 },
          ...(channel ? { channel } : {}),
        },
      },
      {
        name: "tablet",
        dependencies: ["fresh"],
        testIgnore: /(preview|account|fresh)\.spec\.ts/,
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
        dependencies: ["fresh"],
        testIgnore: /(preview|account|fresh)\.spec\.ts/,
        use: {
          ...signedIn,
          ...devices["Desktop Chrome"],
          viewport: { width: 1440, height: 900 },
          ...(channel ? { channel } : {}),
        },
      },
      {
        // Tests that change the account itself, after every page test, or on a
        // machine of their own in CI (tests/e2e/support/parts.ts).
        name: "account",
        testMatch: /account\.spec\.ts/,
        dependencies: ["phone", "tablet", "laptop"],
        use: {
          ...devices["Desktop Chrome"],
          viewport: { width: 1440, height: 900 },
          ...(channel ? { channel } : {}),
        },
      },
    ],
    partFor(process.env),
  ),
  webServer: process.env.BASE_URL
    ? undefined
    : [
        {
          command: "node tests/support/mock-anthropic.mjs",
          url: `http://127.0.0.1:${MOCK_AI_PORT}/health`,
          env: { MOCK_ANTHROPIC_PORT: String(MOCK_AI_PORT) },
          reuseExistingServer: !process.env.CI,
          timeout: 10_000,
        },
        {
          command: "npm run start",
          url: "http://localhost:3000/api/health",
          env: {
            ANTHROPIC_BASE_URL: `http://127.0.0.1:${MOCK_AI_PORT}`,
            ANTHROPIC_API_KEY: "mock-key-for-browser-tests",
            CRON_SECRET: TEST_CRON_SECRET,
          },
          reuseExistingServer: !process.env.CI,
          timeout: 60_000,
        },
      ],
});
