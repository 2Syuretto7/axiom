import { readFileSync } from "node:fs";
import { chromium, expect, test, type Page } from "@playwright/test";
import lighthouse from "lighthouse";
import { STORAGE_STATE } from "./paths";

/**
 * Accessibility and performance budgets for the key pages, at each of the
 * three sizes (every project runs them at its own).
 *
 * - Accessibility: Lighthouse scores each page 95 or more, as the merge
 *   rule asks, in addition to the axe checks in smoke.spec.ts.
 * - Performance: the Core Web Vitals "good" marks, largest contentful paint
 *   within 2.5 seconds and layout shift within 0.1, and a cap on what the
 *   page downloads: its JavaScript, and everything together, compressed.
 *
 * The byte caps sit a little above what the pages need today, so a change
 * that makes a page much heavier has to say why, by raising them here.
 */

const PAGES = [
  "/",
  "/lessons/f1.counting",
  "/map",
  "/capstones/f1.mini-1",
  "/portfolio",
  "/settings",
];

const BUDGET = {
  lcpMs: 2500,
  cls: 0.1,
  /** JavaScript, compressed, as downloaded on a first visit. The capstone page, with its editors, needs about 260. */
  scriptKb: 320,
  /** Everything a first visit downloads, compressed: HTML, CSS, fonts, scripts. A lesson needs about 440. */
  totalKb: 550,
  /** The Lighthouse accessibility score, out of 100. */
  accessibility: 95,
};

type Vitals = { lcp: number; cls: number; scriptBytes: number; totalBytes: number };

/** Measures the page as it loads: paint, shift and bytes, from the browser's own timings. */
async function measure(page: Page, path: string): Promise<Vitals> {
  await page.goto(path, { waitUntil: "load" });
  return page.evaluate(
    () =>
      new Promise<Vitals>((resolve) => {
        let lcp = 0;
        let cls = 0;
        new PerformanceObserver((list) => {
          for (const e of list.getEntries()) lcp = Math.max(lcp, e.startTime);
        }).observe({ type: "largest-contentful-paint", buffered: true });
        new PerformanceObserver((list) => {
          for (const e of list.getEntries() as Array<
            PerformanceEntry & { value: number; hadRecentInput: boolean }
          >)
            if (!e.hadRecentInput) cls += e.value;
        }).observe({ type: "layout-shift", buffered: true });
        // Give late paints and shifts a moment to land.
        setTimeout(() => {
          const resources = performance.getEntriesByType("resource") as PerformanceResourceTiming[];
          const nav = performance.getEntriesByType("navigation")[0] as PerformanceResourceTiming;
          const scripts = resources.filter(
            (r) => r.initiatorType === "script" || /\.m?js(\?|$)/.test(r.name),
          );
          const sum = (rs: PerformanceResourceTiming[]) =>
            rs.reduce((a, r) => a + (r.transferSize || r.encodedBodySize || 0), 0);
          resolve({
            lcp,
            cls,
            scriptBytes: sum(scripts),
            totalBytes: sum(resources) + (nav?.transferSize || nav?.encodedBodySize || 0),
          });
        }, 1500);
      }),
  );
}

/** The session cookie and any preview bypass, so Lighthouse sees the signed-in pages. */
function lighthouseHeaders(): Record<string, string> {
  const state = JSON.parse(readFileSync(STORAGE_STATE, "utf8")) as {
    cookies: Array<{ name: string; value: string }>;
  };
  const headers: Record<string, string> = {
    Cookie: state.cookies.map((c) => `${c.name}=${c.value}`).join("; "),
  };
  const bypass = process.env.VERCEL_AUTOMATION_BYPASS_SECRET;
  if (bypass) headers["x-vercel-protection-bypass"] = bypass;
  return headers;
}

test.describe("budgets", () => {
  for (const path of PAGES) {
    test(`${path} loads within the performance budget`, async ({ page }) => {
      // A cold first visit: nothing cached.
      const v = await measure(page, path);
      test.info().annotations.push({
        type: "vitals",
        description: `LCP ${Math.round(v.lcp)} ms, CLS ${v.cls.toFixed(3)}, JS ${Math.round(v.scriptBytes / 1024)} KB, total ${Math.round(v.totalBytes / 1024)} KB`,
      });
      expect(v.lcp, "largest contentful paint, ms").toBeLessThanOrEqual(BUDGET.lcpMs);
      expect(v.cls, "cumulative layout shift").toBeLessThanOrEqual(BUDGET.cls);
      expect(v.scriptBytes / 1024, "JavaScript, KB compressed").toBeLessThanOrEqual(
        BUDGET.scriptKb,
      );
      expect(v.totalBytes / 1024, "everything, KB compressed").toBeLessThanOrEqual(BUDGET.totalKb);
    });
  }

  test("every key page scores 95 or more for accessibility in Lighthouse", async ({}, info) => {
    test.setTimeout(180_000);
    const viewport = info.project.use.viewport!;
    const mobile = viewport.width < 1024;
    const port = 9300 + info.parallelIndex;
    const browser = await chromium.launch({ args: [`--remote-debugging-port=${port}`] });
    try {
      const baseURL = String(info.project.use.baseURL);
      const failures: string[] = [];
      for (const path of PAGES) {
        const result = await lighthouse(new URL(path, baseURL).toString(), {
          port,
          output: "json",
          logLevel: "error",
          onlyCategories: ["accessibility"],
          extraHeaders: lighthouseHeaders(),
          formFactor: mobile ? "mobile" : "desktop",
          screenEmulation: {
            mobile,
            width: viewport.width,
            height: viewport.height,
            deviceScaleFactor: mobile ? 2 : 1,
            disabled: false,
          },
          throttlingMethod: "provided",
        });
        const category = result?.lhr.categories.accessibility;
        const score = Math.round((category?.score ?? 0) * 100);
        info.annotations.push({ type: "accessibility", description: `${path}: ${score}` });
        if (score < BUDGET.accessibility) {
          const failing = (category?.auditRefs ?? [])
            .filter((r) => r.weight > 0 && (result!.lhr.audits[r.id]?.score ?? 1) < 1)
            .map((r) => r.id);
          failures.push(`${path} scored ${score}: ${failing.join(", ")}`);
        }
      }
      expect(failures).toEqual([]);
    } finally {
      await browser.close();
    }
  });
});
