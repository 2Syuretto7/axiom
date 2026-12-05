/**
 * The rules behind the equilibrium board of Foundations 5: a principle fits
 * a judgement when it permits exactly what the judgement says is right, and
 * equilibrium needs no clash and no judgement given up. Checked for every
 * principle and every way of keeping or giving up the judgements.
 */
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  CASES,
  PRINCIPLES,
  balance,
  clashes,
  fits,
  principle,
  type PromiseCase,
} from "@/lib/viz/method";

const keptSets = fc.array(fc.boolean(), { minLength: CASES.length, maxLength: CASES.length });
const anyPrinciple = fc.constantFrom(...PRINCIPLES);

describe("the promise cases", () => {
  it("are judged by a rule the harm principle states: breaking is right exactly when it prevents serious harm", () => {
    for (const c of CASES) expect(c.right).toBe(c.harm);
  });

  it("include cases on both sides, so no principle that permits everything or nothing fits them all", () => {
    expect(CASES.some((c) => c.right)).toBe(true);
    expect(CASES.some((c) => !c.right)).toBe(true);
  });
});

describe("fitting a principle to judgements", () => {
  it("the harm principle fits every judgement", () => {
    for (const c of CASES) expect(fits(principle("harm"), c)).toBe(true);
  });

  it("always keeping a promise clashes exactly where breaking it is right", () => {
    expect(
      clashes(
        principle("always"),
        CASES,
        CASES.map(() => true),
      ),
    ).toEqual(CASES.flatMap((c, i) => (c.right ? [i] : [])));
  });

  it("keeping a promise unless breaking it suits you clashes with every judgement", () => {
    expect(
      clashes(
        principle("gain"),
        CASES,
        CASES.map(() => true),
      ),
    ).toEqual(CASES.map((_, i) => i));
  });

  it("a principle fits a case exactly when it permits what the judgement says is right", () => {
    fc.assert(
      fc.property(
        anyPrinciple,
        fc.boolean(),
        fc.boolean(),
        fc.boolean(),
        (p, harm, gain, right) => {
          const c: PromiseCase = { text: "", harm, gain, right };
          expect(fits(p, c)).toBe(p.permits(c) === right);
        },
      ),
    );
  });
});

describe("the balance", () => {
  it("is a clash exactly when some kept judgement does not fit", () => {
    fc.assert(
      fc.property(anyPrinciple, keptSets, (p, kept) => {
        const clash = CASES.some((c, i) => kept[i] && !fits(p, c));
        expect(balance(p, CASES, kept) === "clash").toBe(clash);
      }),
    );
  });

  it("giving up just the clashing judgements always ends the clash", () => {
    fc.assert(
      fc.property(anyPrinciple, (p) => {
        const kept = CASES.map((c) => fits(p, c));
        expect(clashes(p, CASES, kept)).toEqual([]);
        expect(balance(p, CASES, kept)).not.toBe("clash");
      }),
    );
  });

  it("reaches equilibrium only with the harm principle and every judgement kept", () => {
    fc.assert(
      fc.property(anyPrinciple, keptSets, (p, kept) => {
        const equilibrium = balance(p, CASES, kept) === "equilibrium";
        expect(equilibrium).toBe(p.key === "harm" && kept.every(Boolean));
      }),
    );
  });

  it("is cheap whenever nothing clashes but a judgement was given up", () => {
    fc.assert(
      fc.property(anyPrinciple, keptSets, (p, kept) => {
        const state = balance(p, CASES, kept);
        if (state === "cheap") {
          expect(kept.some((k) => !k)).toBe(true);
          expect(clashes(p, CASES, kept)).toEqual([]);
        }
      }),
    );
  });
});
