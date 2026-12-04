import { expect, test } from "@playwright/test";
import { PREVIEW_CHECKS } from "./preview-checks";

// Signed out, and changing nothing, so they can run against Arnav's own data.
test.use({ storageState: { cookies: [], origins: [] } });

for (const check of PREVIEW_CHECKS) {
  test(`${check.path}: ${check.why}`, async ({ request }) => {
    const response = await request.get(check.path, { failOnStatusCode: false });
    expect(response.status()).toBe(check.status);
    if (check.lands)
      expect(new URL(response.url()).pathname + new URL(response.url()).search).toMatch(
        check.lands,
      );
    else expect(new URL(response.url()).pathname).toBe(check.path);
    expect(await response.text()).toContain(check.holds);
  });
}

// Only against a preview, given the commit it should be serving.
const sha = process.env.PREVIEW_SHA;
if (sha) {
  test("the preview's health is for the commit being checked", async ({ request }) => {
    const body = await (await request.get("/api/health")).json();
    expect(sha.startsWith(body.commit)).toBe(true);
  });
}
