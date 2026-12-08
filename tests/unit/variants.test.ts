/**
 * Fresh variants. Property tests run every code generator over many seeds
 * and check each variant against an independent solver; uniqueness tests
 * check that fingerprints tell questions apart and that a learner is never
 * served the same question twice while a fresh one exists.
 */
import { describe, expect, it } from "vitest";
import { answerSpecSchema } from "@/lib/assess/answers";
import { checkAnswer } from "@/lib/assess/check";
import {
  fingerprint,
  similarity,
  TOO_CLOSE,
  tooClose,
  words,
} from "@/lib/assess/variants/fingerprint";
import {
  asWritten,
  freshFor,
  fromGenerator,
  fromPool,
  variantFits,
  type PoolVariant,
} from "@/lib/assess/variants/fresh";
import { asServed, OPTIONS, servedAsChoice } from "@/lib/assess/choices";
import {
  FEWER_GENERATORS,
  GENERATORS,
  generate,
  hasGenerator,
  MIN_GENERATORS,
} from "@/lib/assess/variants/generators";
import { numberWord, seeded } from "@/lib/assess/variants/random";
import { loadContent } from "@/lib/content/load";
import { renderMarkdown } from "@/lib/math/markdown";
import { asAnswer, hasSolver, solve } from "../support/variant-solvers";

const items = loadContent().items;
const template = (id: string) => items.find((i) => i.id === id)!;
const SEEDS = 500;

/** Dollar signs pair up, so no formula runs on into the text after it. */
const balanced = (s: string) => (s.match(/(?<!\\)\$/g) ?? []).length % 2 === 0;

describe("the seeded random source", () => {
  it("gives the same numbers for the same seed", () => {
    const a = seeded(42);
    const b = seeded(42);
    const xs = Array.from({ length: 50 }, () => a.next());
    expect(Array.from({ length: 50 }, () => b.next())).toEqual(xs);
    expect(xs.every((x) => x >= 0 && x < 1)).toBe(true);
  });

  it("keeps whole numbers within their bounds and reaches both ends", () => {
    const rng = seeded(7);
    const seen = new Set(Array.from({ length: 2000 }, () => rng.int(3, 9)));
    expect([...seen].sort()).toEqual([3, 4, 5, 6, 7, 8, 9]);
  });

  it("shuffles without losing or adding anything", () => {
    const rng = seeded(1);
    const xs = ["a", "b", "c", "d", "e"];
    const shuffled = rng.shuffle(xs);
    expect([...shuffled].sort()).toEqual(xs);
    expect(xs).toEqual(["a", "b", "c", "d", "e"]);
  });

  it("writes numbers as a child says them", () => {
    expect(numberWord(0)).toBe("zero");
    expect(numberWord(13)).toBe("thirteen");
    expect(numberWord(40)).toBe("forty");
    expect(numberWord(99)).toBe("ninety-nine");
    expect(() => numberWord(100)).toThrow(RangeError);
    expect(() => numberWord(2.5)).toThrow(RangeError);
  });
});

describe("code generators", () => {
  const ids = Object.keys(GENERATORS);

  it("each vary a real template, and each has an independent solver", () => {
    expect(ids.length).toBeGreaterThan(0);
    for (const id of ids) {
      expect(template(id), id).toBeDefined();
      expect(hasSolver(id), id).toBe(true);
      expect(hasGenerator(id)).toBe(true);
    }
    expect(hasGenerator("f1.counting.saucers")).toBe(false);
    expect(() => generate("f1.counting.saucers", 1)).toThrow();
  });

  it("have solvers that get the template as written right", () => {
    for (const id of ids) {
      const t = template(id);
      expect(checkAnswer(t.answer, asAnswer(t.answer, solve(id, t.prompt))).correct, id).toBe(true);
    }
  });

  describe.each(ids)("%s", (id) => {
    const t = template(id);
    const variants = Array.from({ length: SEEDS }, (_, seed) => generate(id, seed));

    it("gives the same variant for the same seed", () => {
      for (const seed of [0, 1, 99, 123_456, 2 ** 31 - 1]) {
        expect(generate(id, seed)).toEqual(generate(id, seed));
      }
    });

    it("makes well-formed questions of the template's kind", () => {
      for (const v of variants) {
        expect(answerSpecSchema.safeParse(v.answer).success).toBe(true);
        expect(v.answer.kind).toBe(t.answer.kind);
        if (v.answer.kind === "expression" && t.answer.kind === "expression") {
          expect(v.answer.form).toBe(t.answer.form);
        }
        expect(v.prompt.length).toBeGreaterThan(10);
        expect(v.solution.length).toBeGreaterThan(10);
        expect(v.hints.length).toBeGreaterThanOrEqual(1);
        expect(v.hints.length).toBeLessThanOrEqual(3);
        for (const text of [v.prompt, v.solution, ...v.hints]) {
          expect(text).not.toMatch(/undefined|NaN|\[object/);
          expect(balanced(text), text).toBe(true);
        }
      }
    });

    it("keeps every formula short enough for one line of a phone", () => {
      // A formula does not break across lines, so a long one pushes past a 375px screen.
      const longest = (text: string) =>
        Math.max(
          0,
          ...[...text.matchAll(/\$([^$]+)\$/g)].map(
            (m) => m[1].replace(/\\[a-zA-Z]+/g, "x").replace(/[{}]/g, "").length,
          ),
        );
      for (const v of variants) {
        for (const text of [v.prompt, v.solution, ...v.hints]) {
          expect(longest(text), text).toBeLessThanOrEqual(30);
        }
      }
    });

    it("typesets every part without a formula error", () => {
      for (const v of variants.slice(0, 100)) {
        for (const text of [v.prompt, v.solution, ...v.hints]) {
          expect(renderMarkdown(text), text).not.toContain("katex-error");
        }
      }
    });

    // Some solvers search by brute force over every seed, which takes seconds on a slow runner.
    it("has an answer the independent solver agrees with", () => {
      for (const v of variants) {
        const solved = asAnswer(v.answer, solve(id, v.prompt));
        expect(checkAnswer(v.answer, solved).correct, v.prompt).toBe(true);
      }
    }, 30_000);

    it("works the answer out in its solution, and keeps choices to the template's", () => {
      for (const v of variants) {
        if (v.answer.kind === "expression") {
          // Read as typeset: $1{,}200$ is 1200.
          expect(v.solution.replace(/\{,\}/g, ""), v.prompt).toContain(v.answer.expected);
        }
        if (v.answer.kind === "choice" && t.answer.kind === "choice") {
          expect([...v.answer.options].sort()).toEqual([...t.answer.options].sort());
          expect(v.answer.correct).toHaveLength(t.answer.correct.length);
        }
      }
    });

    it("can be served as a choice of four where its template is", () => {
      if (!servedAsChoice(t.mode, t.answer)) return;
      for (const v of variants) {
        const served = asServed({
          mode: t.mode,
          answer: v.answer,
          fingerprint: fingerprint(v.prompt, v.answer),
        });
        expect(served.answer.kind, v.prompt).toBe("choice");
        if (served.answer.kind === "choice") expect(served.answer.options).toHaveLength(OPTIONS);
      }
    });

    it("makes many different questions", () => {
      const prints = new Set(variants.map((v) => fingerprint(v.prompt, v.answer)));
      // The smallest space, Counting's two choice questions, still has dozens.
      expect(prints.size).toBeGreaterThanOrEqual(40);
      expect(variants.filter((v) => v.prompt !== t.prompt).length).toBeGreaterThan(SEEDS * 0.9);
    });
  });
});

describe("generator coverage", () => {
  const content = loadContent();
  const ideas = [...content.concepts.keys()];
  /** Generators on each idea's quick questions, which are served as choices. */
  const quick = new Map(ideas.map((id) => [id, [] as string[]]));
  for (const id of Object.keys(GENERATORS)) {
    const t = template(id);
    if (t.mode === "fluency") quick.get(t.concept)?.push(id);
  }

  it.each(ideas)("%s has enough generators, or says why not", (idea) => {
    const n = quick.get(idea)!.length;
    if (idea in FEWER_GENERATORS) {
      // The list stays honest: an idea that has caught up leaves it.
      expect(n, `${idea} has ${n} now; take it off FEWER_GENERATORS`).toBeLessThan(MIN_GENERATORS);
      expect(FEWER_GENERATORS[idea].length).toBeGreaterThan(30);
    } else {
      expect(n, `${idea} has ${n} generators on its quick questions`).toBeGreaterThanOrEqual(
        MIN_GENERATORS,
      );
    }
  });

  it("names only ideas that exist", () => {
    for (const idea of Object.keys(FEWER_GENERATORS)) expect(ideas, idea).toContain(idea);
  });
});

describe("fingerprints", () => {
  const expression = template("f1.counting.from-to").answer;
  const choice = template("f1.counting.skip").answer;

  it("ignore typesetting, case and spacing", () => {
    const a = fingerprint("How many whole numbers are smaller than $6$?", expression);
    expect(fingerprint("how  many whole numbers are smaller than 6 ?", expression)).toBe(a);
    expect(fingerprint("How many whole numbers are \\textbf{smaller} than $6$?", expression)).toBe(
      a,
    );
    expect(words("What is $\\card{\\set{a, b}}$?")).toEqual(["what", "is", "a", "b"]);
  });

  it("ignore the order options are listed in", () => {
    if (choice.kind !== "choice") throw new Error("Expected a choice item");
    const prompt = template("f1.counting.skip").prompt;
    const reordered = { ...choice, options: [...choice.options].reverse(), correct: [0] };
    expect(fingerprint(prompt, reordered)).toBe(fingerprint(prompt, choice));
  });

  it("tell apart questions that differ in a single operator, connective or bracket", () => {
    const differ = (a: string, b: string) =>
      expect(fingerprint(a, expression)).not.toBe(fingerprint(b, expression));
    differ("What is $P \\land Q$?", "What is $P \\lor Q$?");
    differ("What is $\\neg P \\land Q$?", "What is $P \\land \\neg Q$?");
    differ("What is $\\neg(P \\land Q)$?", "What is $\\neg P \\land Q$?");
    differ("What is $P \\to Q$?", "What is $P \\leftrightarrow Q$?");
    differ("What is $3 + 4$?", "What is $3 \\times 4$?");
    differ("What is $(2 + 3) \\times 4$?", "What is $2 + 3 \\times 4$?");
    differ("What is $12 - 4$?", "What is $12 \\div 4$?");
    differ("What is $2^5$?", "What is $25$?");
    differ("How many members has $A \\cup B$?", "How many members has $A \\cap B$?");
    differ("How many members has $A \\setminus B$?", "How many members has $B \\setminus A$?");
    differ("Is $A \\subseteq B$?", "Is $A \\not\\subseteq B$?");
    differ("Is $3 \\in A$?", "Is $3 \\notin A$?");
    // A thousands separator and spacing are only typesetting.
    expect(fingerprint("What is $1{,}200 \\times 0$?", expression)).toBe(
      fingerprint("What is $1200 \\times 0$?", expression),
    );
    expect(words("Is $\\neg P$ true?")).toEqual(["is", "not", "p", "true"]);
    expect(words("$x \\le 5$ and $\\left(x\\right)$")).toEqual([
      "x",
      "atmost",
      "5",
      "and",
      "open",
      "x",
      "close",
    ]);
  });

  it("tell apart questions that differ in a single number", () => {
    expect(fingerprint("What is the successor of $99$?", expression)).not.toBe(
      fingerprint("What is the successor of $98$?", expression),
    );
  });
});

describe("closeness", () => {
  const original =
    "Meera counts the chairs in a hall and gets $12$. Tom counts the same chairs in a different order and gets $13$. Nobody moved a chair. What follows?";

  it("turns away a near copy", () => {
    expect(similarity(original, original)).toBe(1);
    expect(tooClose(original, original.replace("Meera", "Asha"))).toBe(true);
    expect(tooClose(original, original.replace("$12$", "$15$"))).toBe(true);
  });

  it("lets a genuinely new question through", () => {
    const fresh =
      "Two librarians count the books on one shelf, one from the left and one from the right. One gets $40$ and the other $41$. No book was moved. What can you conclude?";
    expect(similarity(original, fresh)).toBeLessThan(TOO_CLOSE);
    expect(tooClose(original, fresh)).toBe(false);
  });
});

describe("choosing a fresh question", () => {
  const counter = (seed: number) => {
    const rng = seeded(seed);
    return () => rng.next();
  };
  const poolFor = (id: string, n: number): PoolVariant[] =>
    Array.from({ length: n }, (_, k) => ({
      id: `00000000-0000-4000-8000-00000000000${k}`,
      prompt: `${template(id).prompt} (variant ${k})`,
      answer: template(id).answer,
      hints: template(id).hints,
      solution: template(id).solution,
      fingerprint: fingerprint(`${template(id).prompt} (variant ${k})`, template(id).answer),
      model: "claude-sonnet-5-5",
    }));

  it("never serves a question twice while a generator has fresh ones", () => {
    const item = template("f1.counting.fence");
    const served = new Set<string>();
    const random = counter(3);
    for (let n = 0; n < 60; n++) {
      const c = freshFor(item, { served, pool: [], random });
      expect(c.repeat).toBe(false);
      expect(served.has(c.fingerprint)).toBe(false);
      expect(c.variantSeed).not.toBeNull();
      expect(c.generatorVersion).toBe(
        `f1.counting.fence@${GENERATORS["f1.counting.fence"].version}`,
      );
      served.add(c.fingerprint);
    }
  });

  it("serves a generated variant exactly as its seed gives it", () => {
    const item = template("f1.counting.pages");
    const c = fromGenerator(item, 77);
    const v = generate(item.id, 77);
    expect(c).toMatchObject({
      prompt: v.prompt,
      answer: v.answer,
      variantSeed: 77,
      source: "template",
    });
    expect(c.fingerprint).toBe(fingerprint(v.prompt, v.answer));
  });

  it("uses checked AI variants, unused ones first, where there is no generator", () => {
    const item = template("f1.counting.saucers");
    const pool = poolFor(item.id, 2);
    const served = new Set<string>([pool[0].fingerprint]);
    const c = freshFor(item, { served, pool, random: counter(1) });
    expect(c).toMatchObject({ source: "ai_variant", variantId: pool[1].id, repeat: false });
    expect(c.fingerprint).toBe(fromPool(item, pool[1]).fingerprint);
  });

  it("never serves a variant written before its question was rewritten", () => {
    // A System Two question that is now a typed word: a variant written when it was a choice.
    const word = template("f1.counting.saucers");
    const [fits] = poolFor(word.id, 1);
    const old: PoolVariant = {
      ...fits,
      id: "old-choice",
      answer: { kind: "choice", options: ["Cups", "Saucers", "Neither"], correct: [1] },
      fingerprint: "old-choice-print",
    };
    expect(variantFits(word, old.answer)).toBe(false);
    expect(variantFits(word, fits.answer)).toBe(true);
    const c = freshFor(word, { served: new Set(), pool: [old, fits], random: counter(1) });
    expect(c).toMatchObject({ source: "ai_variant", variantId: fits.id });
    // With only the old one, the question is served as written.
    const alone = freshFor(word, { served: new Set(), pool: [old], random: counter(1) });
    expect(alone).toMatchObject({ source: "template", variantId: null });

    // A System One choice of four: a variant with three options, or two right, does not fit.
    const choice = template("f1.addition.which-law");
    expect(choice.answer.kind).toBe("choice");
    if (choice.answer.kind !== "choice") return;
    expect(variantFits(choice, choice.answer)).toBe(true);
    expect(
      variantFits(choice, { ...choice.answer, options: choice.answer.options.slice(0, 3) }),
    ).toBe(false);
    expect(variantFits(choice, { ...choice.answer, correct: [0, 1] })).toBe(false);
  });

  it("falls back to the template as written, then says when it must repeat", () => {
    const item = template("f1.counting.saucers");
    const pool = poolFor(item.id, 1);
    const served = new Set<string>([pool[0].fingerprint]);
    const first = freshFor(item, { served, pool, random: counter(1) });
    expect(first).toMatchObject({ source: "template", variantSeed: null, repeat: false });
    expect(first.fingerprint).toBe(asWritten(item).fingerprint);
    served.add(first.fingerprint);
    expect(freshFor(item, { served, pool, random: counter(1) }).repeat).toBe(true);
  });

  it("repeats rather than fails once a generator's every question is used", () => {
    const item = template("f1.counting.below");
    const served = new Set<string>();
    for (let seed = 0; seed < 20_000; seed++) {
      const v = generate(item.id, seed);
      served.add(fingerprint(v.prompt, v.answer));
    }
    served.add(asWritten(item).fingerprint);
    const c = freshFor(item, { served, pool: [], random: counter(5) });
    expect(c.repeat).toBe(true);
  });
});
