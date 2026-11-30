import { expect, test } from "@playwright/test";
import { TEST_CRON_SECRET } from "./paths";

/**
 * The nightly variant job's door: shut without the scheduler's secret, and
 * with it, a dry run reports what the night would do and sends nothing. On
 * a preview the secret is Vercel's own, so only the shut door is checked
 * there unless CRON_SECRET is given.
 */
const secret = process.env.BASE_URL ? process.env.CRON_SECRET : TEST_CRON_SECRET;
const PATH = "/api/cron/variants";
const bypass = process.env.VERCEL_AUTOMATION_BYPASS_SECRET;
/** Without the learner's session: the secret is the only way in. */
const extraHTTPHeaders = bypass ? { "x-vercel-protection-bypass": bypass } : undefined;

test.describe("the nightly variant job", () => {
  test.beforeEach(({}, info) => {
    test.skip(info.project.name !== "laptop", "One server: checked once.");
  });

  test("is shut to anyone without the scheduler's secret", async ({ playwright, baseURL }) => {
    const api = await playwright.request.newContext({ baseURL, extraHTTPHeaders });
    expect((await api.get(`${PATH}?dry=1`)).status()).toBe(401);
    const wrong = await api.get(`${PATH}?dry=1`, {
      headers: { authorization: "Bearer not-the-secret-not-the-secret-not-the-secret" },
    });
    expect(wrong.status()).toBe(401);
    await api.dispose();
  });

  test("reports a dry run and sends nothing", async ({ playwright, baseURL }) => {
    test.skip(!secret, "The preview's secret was not given.");
    const api = await playwright.request.newContext({ baseURL, extraHTTPHeaders });
    const res = await api.get(`${PATH}?dry=1`, { headers: { authorization: `Bearer ${secret}` } });
    expect(res.status()).toBe(200);
    const report = await res.json();
    expect(report).toMatchObject({
      dryRun: true,
      sent: { verify: { batchId: null }, generate: { batchId: null } },
    });
    expect(Array.isArray(report.demand)).toBe(true);
    await api.dispose();
  });
});
