/**
 * Traditional logic, checked against brute force: every way of filling the
 * eight regions of three classes, with and without every class having
 * members. The square, the rules for syllogisms and the Venn test must all
 * agree with what is true in every such model, not just with the textbook.
 */
import { describe, expect, it } from "vitest";
import {
  FIGURES,
  FORMS,
  IMPORT_NAMES,
  REGIONS,
  VALID_NAMES,
  draw,
  figureOf,
  formName,
  inside,
  premisesOf,
  regionsOf,
  relation,
  rulesKept,
  squareFrom,
  squareReason,
  syllogism,
  vennVerdict,
  type Form,
  type Mood,
  type Prop,
  type Term,
} from "@/lib/assess/logic/categorical";

/** A model: the set of occupied regions, as a bitmask over the eight regions 0 to 7. */
const MODELS = Array.from({ length: 256 }, (_, i) => i);
const occupied = (model: number, r: number) => (model & (1 << r)) !== 0;
const has = (model: number, t: Term) => REGIONS.some((r) => occupied(model, r) && inside(r, t));

/** The truth of a proposition in a model, from the meaning of the four forms alone. */
function truth(p: Prop, model: number) {
  const some = (pred: boolean) =>
    REGIONS.some(
      (r) => occupied(model, r) && inside(r, p.subject) && inside(r, p.predicate) === pred,
    );
  switch (p.form) {
    case "A":
      return !some(false);
    case "E":
      return !some(true);
    case "I":
      return some(true);
    default:
      return some(false);
  }
}

function valid(premises: Prop[], conclusion: Prop, withImport: boolean) {
  return MODELS.filter(
    (m) => !withImport || (["S", "P", "M"] as Term[]).every((t) => has(m, t)),
  ).every((m) => !premises.every((p) => truth(p, m)) || truth(conclusion, m));
}

const MOODS: Mood[] = FORMS.flatMap((a) =>
  FORMS.flatMap((b) => FORMS.map((c) => [a, b, c] as Mood)),
);
const ALL = MOODS.flatMap((mood) => FIGURES.map((figure) => ({ mood, figure })));

describe("the square of opposition", () => {
  const sp = (form: Form): Prop => ({ form, subject: "S", predicate: "P" });

  it("settles each form exactly as brute force does, with and without existential import", () => {
    for (const withImport of [true, false])
      for (const given of FORMS)
        for (const value of [true, false]) {
          const got = squareFrom(given, value, withImport);
          for (const f of FORMS) {
            const ms = MODELS.filter(
              (m) => (!withImport || has(m, "S")) && truth(sp(given), m) === value,
            ).map((m) => truth(sp(f), m));
            const want = ms.every(Boolean)
              ? "true"
              : ms.every((v) => !v)
                ? "false"
                : "undetermined";
            expect(got[f], `${given} ${value} ${withImport} -> ${f}`).toBe(want);
          }
        }
  });

  it("gives each settled form a reason that agrees with its value", () => {
    for (const withImport of [true, false])
      for (const given of FORMS)
        for (const value of [true, false]) {
          const got = squareFrom(given, value, withImport);
          for (const f of FORMS) {
            if (f === given) continue;
            expect(squareReason(given, value, f, withImport).split(/[,:]/)[0]).toBe(got[f]);
          }
        }
  });

  it("names the relations as the lesson does", () => {
    expect(relation("A", "O")).toBe("contradictories");
    expect(relation("I", "E")).toBe("contradictories");
    expect(relation("A", "E")).toBe("contraries");
    expect(relation("O", "I")).toBe("subcontraries");
    expect(relation("A", "I")).toBe("subalterns");
    expect(relation("O", "E")).toBe("subalterns");
  });

  it("settles all three others from exactly four starting points", () => {
    const full = FORMS.flatMap((g) => [true, false].map((v) => squareFrom(g, v, true))).filter(
      (vs) => FORMS.every((f) => vs[f] !== "undetermined"),
    );
    expect(full).toHaveLength(4);
  });
});

describe("syllogisms", () => {
  it("keeps the middle term where each figure puts it", () => {
    for (const { mood, figure } of ALL) expect(figureOf(syllogism(mood, figure))).toBe(figure);
  });

  it("finds a form valid by the rules exactly when no model breaks it", () => {
    let count = 0;
    for (const { mood, figure } of ALL) {
      const s = syllogism(mood, figure);
      const byRules = rulesKept(s).every(Boolean);
      expect(byRules, formName(mood, figure)).toBe(valid(premisesOf(s), s.conclusion, false));
      if (byRules) count++;
    }
    expect(count).toBe(15);
  });

  it("names the fifteen valid forms, and the nine more that need every class to have members", () => {
    const outright = ALL.filter(({ mood, figure }) =>
      valid(premisesOf(syllogism(mood, figure)), syllogism(mood, figure).conclusion, false),
    ).map(({ mood, figure }) => formName(mood, figure));
    expect(outright.sort()).toEqual(Object.keys(VALID_NAMES).sort());
    const withImport = ALL.filter(({ mood, figure }) =>
      valid(premisesOf(syllogism(mood, figure)), syllogism(mood, figure).conclusion, true),
    ).map(({ mood, figure }) => formName(mood, figure));
    expect(withImport).toHaveLength(24);
    expect(withImport.filter((n) => !outright.includes(n)).sort()).toEqual(
      Object.keys(IMPORT_NAMES).sort(),
    );
    for (const name of Object.keys(IMPORT_NAMES)) {
      const [mood, figure] = [name.slice(0, 3).split("") as Mood, Number(name[4]) as 1];
      const kept = rulesKept(syllogism(mood, figure));
      expect(kept.slice(0, 4).every(Boolean) && !kept[4], name).toBe(true);
    }
  });
});

describe("the Venn diagram test", () => {
  it("speaks of two regions for each proposition", () => {
    for (const form of FORMS)
      expect(regionsOf({ form, subject: "S", predicate: "M" })).toHaveLength(2);
  });

  it("shows the conclusion exactly when the syllogism is valid", () => {
    for (const { mood, figure } of ALL) {
      const s = syllogism(mood, figure);
      const verdict = vennVerdict(draw(premisesOf(s)), s.conclusion);
      expect(verdict === "valid", formName(mood, figure)).toBe(
        valid(premisesOf(s), s.conclusion, false),
      );
    }
  });

  it("puts a cross in one region only when the other half is shaded", () => {
    for (const { mood, figure } of ALL) {
      const d = draw(premisesOf(syllogism(mood, figure)));
      for (const c of d.crosses) {
        expect(c.length === 1 || c.length === 2).toBe(true);
        expect(c.some((r) => d.shaded.includes(r))).toBe(false);
      }
    }
  });

  it("draws Barbara, Darii and AAA-2 as the lesson does", () => {
    const barbara = syllogism(["A", "A", "A"], 1);
    expect(vennVerdict(draw(premisesOf(barbara)), barbara.conclusion)).toBe("valid");
    const darii = syllogism(["A", "I", "I"], 1);
    expect(draw(premisesOf(darii)).crosses).toEqual([[7]]);
    const aaa2 = syllogism(["A", "A", "A"], 2);
    expect(vennVerdict(draw(premisesOf(aaa2)), aaa2.conclusion)).toBe("open");
  });
});
