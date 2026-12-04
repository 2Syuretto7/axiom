import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { differences, measure, openSession, PAGES, SIZES } from "./parity/parity.mjs";
import { STORAGE_STATE } from "./paths";

/**
 * Axiom's look, held still. Every kind of element on every page, at the
 * three screen sizes and in a short laptop window, is measured exactly as
 * Bedrock measures Axiom for its baseline (tests/e2e/parity/parity.mjs) and
 * compared with the snapshot in tests/e2e/parity/axiom-baseline.json, so an
 * accidental change to type, spacing, borders, fills or colours fails here
 * until the snapshot is refreshed on purpose, on a fresh database as every
 * end-to-end run starts:
 *
 *   STYLE_SNAPSHOT=update npx playwright test --project=fresh
 *
 * Bedrock compares itself with the same file, so a pull request that
 * refreshes it says that Bedrock's baseline needs refreshing too.
 *
 * This runs in its own project, after the setup and before every other page
 * test, so each page is measured as a new learner meets it, as Bedrock's
 * baseline was: nothing learnt, no capstone open, an empty portfolio.
 * Opening these pages changes nothing.
 */

const SNAPSHOT = "tests/e2e/parity/axiom-baseline.json";
const updating = process.env.STYLE_SNAPSHOT === "update";

type Measured = Record<string, Record<string, string> | null>;
type Snapshot = Record<string, Record<string, Measured>>;

const read = (): Snapshot =>
  existsSync(SNAPSHOT) ? JSON.parse(readFileSync(SNAPSHOT, "utf8")) : {};

// Refreshing writes one file, so the pages are measured one after another then.
test.describe.configure({ mode: updating ? "serial" : "parallel" });

for (const [name, paths] of Object.entries(PAGES)) {
  test(`${paths.axiom} (${name}) looks as the snapshot says, at every size`, async ({
    browser,
    baseURL,
  }) => {
    const found: Record<string, Measured> = {};
    for (const [size, options] of Object.entries(SIZES)) {
      const context = await browser.newContext({
        ...options,
        baseURL,
        reducedMotion: "reduce",
        storageState: paths.signedIn ? STORAGE_STATE : undefined,
      });
      if ("session" in paths) await context.addInitScript(openSession, paths.session.axiom);
      const page = await context.newPage();
      await page.goto(paths.axiom);
      await page.waitForLoadState("networkidle");
      found[size] = (await measure(page, name, "axiom")) as Measured;
      await context.close();
    }

    if (updating) {
      const snapshot = read();
      for (const [size, measured] of Object.entries(found))
        (snapshot[size] ??= {})[name] = measured;
      writeFileSync(SNAPSHOT, `${JSON.stringify(snapshot, null, 2)}\n`);
      return;
    }
    const snapshot = read();
    const changed = Object.entries(found).flatMap(([size, measured]) =>
      differences(snapshot[size]?.[name] ?? {}, measured).map((d: string) => `${size}: ${d}`),
    );
    expect(
      changed,
      "Refresh the snapshot only for a change made on purpose (see the top of this file)",
    ).toEqual([]);
  });
}
