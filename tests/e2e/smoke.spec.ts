import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { doubledRules } from "./support/rules";

const PAGES = [
  "/",
  "/settings",
  "/map",
  "/map/f1.counting",
  "/design",
  "/sign-in",
  "/setup?token=example",
  "/lessons/f1.counting",
  "/lessons/f1.statements",
  "/lessons/f1.addition",
  "/lessons/f1.connectives",
  "/lessons/f1.place-value",
  "/lessons/f1.subtraction",
  "/lessons/f1.arguments",
  "/lessons/f1.multiplication",
  "/lessons/f1.validity",
  "/lessons/f1.division",
  "/lessons/f1.even-odd",
  "/lessons/f1.counterexamples",
  "/lessons/f1.definitions",
  "/lessons/f2.laws",
  "/lessons/f2.distributive",
  "/lessons/f2.soundness",
  "/lessons/f2.zero-one",
  "/lessons/f2.conditionals",
  "/lessons/f2.order",
  "/lessons/f2.powers",
  "/lessons/f2.deduction",
  "/lessons/f2.induction",
  "/lessons/f2.squares",
  "/lessons/f2.strength",
  "/lessons/f2.best-explanation",
  "/lessons/f2.analogy",
  "/lessons/f3.factors",
  "/lessons/f3.fallacies",
  "/lessons/f3.divisibility",
  "/lessons/f3.primes",
  "/lessons/f3.equivocation",
  "/lessons/f3.false-dilemma",
  "/lessons/f3.factorisation",
  "/lessons/f3.hcf",
  "/lessons/f3.lcm",
  "/lessons/f3.begging",
  "/lessons/f3.euclid",
  "/lessons/f3.slippery-slope",
  "/lessons/f3.correlation",
  "/lessons/f3.source",
  "/lessons/f3.straw-man",
  "/lessons/f4.negatives",
  "/lessons/f4.ambiguity",
  "/lessons/f4.use-mention",
  "/lessons/f4.number-line",
  "/lessons/f4.adding",
  "/lessons/f4.charity",
  "/lessons/f4.multiplying",
  "/lessons/f4.hidden-premises",
  "/lessons/f4.absolute-value",
  "/lessons/f4.argument-mapping",
  "/lessons/f4.reconstruction",
  "/lessons/f4.evidence",
  "/lessons/f5.fractions",
  "/lessons/f5.philosophy",
  "/lessons/f5.equivalent",
  "/lessons/f5.analysis",
  "/lessons/f5.comparing",
  "/lessons/f5.adding-fractions",
  "/lessons/f5.thought-experiments",
  "/lessons/f5.multiplying-fractions",
  "/lessons/f5.rationals",
  "/lessons/f5.intuitions",
  "/lessons/f5.decimals",
  "/lessons/f5.repeating",
  "/lessons/f5.equilibrium",
  "/lessons/f5.percentages",
  "/lessons/f5.ratio",
  "/lessons/f5.reading",
  "/lessons/f5.essay",
  "/lessons/f6.inequalities",
  "/lessons/f6.trolley",
  "/lessons/f6.socrates",
  "/lessons/f6.euthyphro",
  "/lessons/f6.rounding",
  "/lessons/f6.sorites",
  "/lessons/f6.theseus",
  "/lessons/f6.magnitude",
  "/lessons/f6.zeno",
  "/lessons/f6.irrational",
  "/lessons/f6.cave",
  "/lessons/f6.dream",
  "/lessons/f7.truth-tables",
  "/lessons/f7.conditional",
  "/lessons/f7.biconditional",
  "/lessons/f7.symbolising",
  "/lessons/f7.tautologies",
  "/lessons/f7.table-test",
  "/lessons/f7.equivalence",
  "/lessons/f7.negation",
  "/lessons/f7.short-table",
  "/lessons/f7.contrapositive",
  "/lessons/f7.necessary-sufficient",
  "/lessons/f7.predicates",
  "/lessons/f7.quantifiers",
  "/lessons/f7.nested",
  "/lessons/f7.negating-quantifiers",
  "/lessons/f7.math-english",
  "/lessons/f8.direct-proof",
  "/lessons/f8.contrapositive-proof",
  "/lessons/f8.contradiction",
  "/lessons/f8.cases",
  "/lessons/f8.disproof",
  "/lessons/f8.existence",
  "/lessons/f8.constructive",
  "/lessons/f8.induction",
  "/lessons/f8.recursive",
  "/lessons/f8.strong-induction",
  "/lessons/f8.well-ordering",
  "/lessons/f8.induction-errors",
  "/lessons/f8.categorical",
  "/lessons/f8.square",
  "/lessons/f8.syllogisms",
  "/lessons/f8.venn",
  "/lessons/f9.sets",
  "/lessons/f9.subsets",
  "/lessons/f9.operations",
  "/lessons/f9.venn-sets",
  "/lessons/f9.power-set",
  "/lessons/f9.products",
  "/lessons/f9.russell",
  "/lessons/f9.relations",
  "/lessons/f9.properties",
  "/lessons/f9.equivalence",
  "/lessons/f9.partitions",
  "/lessons/f9.congruence",
  "/lessons/f9.orders",
  "/lessons/f10.functions",
  "/lessons/f10.domain-range",
  "/lessons/f10.injective",
  "/lessons/f10.surjective",
  "/lessons/f10.bijective",
  "/lessons/f10.composition",
  "/lessons/f10.inverses",
  "/lessons/f10.images",
  "/lessons/f10.finite",
  "/lessons/f10.countable",
  "/lessons/f10.diagonal",
  "/lessons/f10.reals",
  "/practice/00000000-0000-4000-8000-000000000000",
  "/capstones/f1.mini-1",
  "/capstones/f2.mini-2",
  "/capstones/f3.mini-3",
  "/capstones/f4.mini-4",
  "/capstones/f5.mini-5",
  "/capstones/f6.mini-6",
  "/capstones/f7.mini-7",
  "/capstones/f8.mini-8",
  "/capstones/f9.mini-9",
  "/capstones/f10.mini-10",
  "/portfolio",
  "/no-such-page",
];

async function noHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow, "page scrolls sideways").toBeLessThanOrEqual(0);
}

test.describe("home", () => {
  test("shows one headline and the Learn button", async ({ page }) => {
    const response = await page.goto("/");
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName(
      "From counting to the frontier.",
    );
    // A button once there is something to learn; a disabled link before.
    await expect(
      page.getByRole("button", { name: "Learn" }).or(page.getByRole("link", { name: "Learn" })),
    ).toBeVisible();
    await expect(page.locator("html")).toHaveClass(/\bdark\b/);
  });

  test("arrives fully formed with reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const char = page.locator(".burn-char").first();
    await expect(char).toHaveCSS("animation-name", "none");
    await expect(char).toHaveCSS("opacity", "1");
    await expect(page.locator(".follow-in").first()).toHaveCSS("animation-name", "none");
  });
});

for (const path of PAGES) {
  test.describe(`page ${path}`, () => {
    test("fits the screen without sideways scrolling", async ({ page }) => {
      await page.goto(path);
      await noHorizontalOverflow(page);
    });

    test("uses only square corners and 2px controls", async ({ page }) => {
      await page.goto(path);
      const offenders = await page.evaluate(() => {
        const bad: string[] = [];
        for (const el of Array.from(document.querySelectorAll<HTMLElement>("body *"))) {
          if (el.className && String(el.className).includes("rounded-full")) continue;
          const style = getComputedStyle(el);
          const radii = [
            style.borderTopLeftRadius,
            style.borderTopRightRadius,
            style.borderBottomLeftRadius,
            style.borderBottomRightRadius,
          ].map((r) => parseFloat(r) || 0);
          if (Math.max(...radii) > 2) bad.push(`${el.tagName.toLowerCase()}.${el.className}`);
        }
        return bad;
      });
      expect(offenders).toEqual([]);
    });

    for (const theme of ["dark", "light"] as const) {
      test(`meets WCAG AA in the ${theme} theme`, async ({ page }) => {
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.goto(path);
        if (theme === "light") {
          await page.evaluate(() => localStorage.setItem("axiom-theme", "light"));
          await page.reload();
          await expect(page.locator("html")).not.toHaveClass(/\bdark\b/);
        }
        const results = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
          .analyze();
        expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
      });
    }
  });
}

/**
 * Rules drawn once, as in Bedrock's shell test: a list or block that ends a
 * section leaves its closing rule to the next section's. Every lesson is
 * checked in tests/e2e/lesson-spacing.spec.ts, and the states a learner
 * reaches (questions answered, a lesson complete, the recall questions, a
 * graded capstone, spending in Settings) where they are reached.
 */
const RULED_PAGES = ["/", "/settings", "/map", "/portfolio", "/design", "/capstones/f1.mini-1"];

for (const path of RULED_PAGES) {
  test(`${path} draws no rule twice`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(await doubledRules(page, "body")).toEqual([]);
  });
}

test("health check answers at request time, in true or false only", async ({ request }) => {
  const response = await request.get("/api/health");
  expect(response.headers()["cache-control"]).toBe("no-store");
  const body = await response.json();
  expect(body).toEqual({
    ok: true,
    database: true,
    schema: true,
    hashing: true,
    ai: true,
    config: { database: true, anthropic: true, auth: true, cron: true },
    environment: expect.any(String),
    commit: body.commit === null ? null : expect.stringMatching(/^[0-9a-f]{7,12}$/),
  });
  expect(response.status()).toBe(200);
});
