/**
 * Sentences of logic for the Foundations 7 generators, each with its LaTeX
 * and its own truth function, so a generator works out its answer without
 * the parser or the truth-table code that the independent solvers use.
 * Unlike the smaller set in ../worlds, these take up to five letters and
 * the biconditional.
 */
import type { Rng } from "../random";

export type Name = "P" | "Q" | "R" | "S" | "T";
export type World = Partial<Record<Name, boolean>>;
export type Kind = "and" | "or" | "implies" | "iff";

export type Sentence = {
  tex: string;
  /** The letters it mentions, in alphabetical order. */
  letters: Name[];
  value(w: World): boolean;
  /** Whether a binary connective is on top, which needs brackets inside another. */
  binary: boolean;
  top: Kind | "not" | "letter";
  parts: Sentence[];
};

export const NAMES: readonly Name[] = ["P", "Q", "R", "S", "T"];

const TEX: Record<Kind, string> = {
  and: "\\land",
  or: "\\lor",
  implies: "\\to",
  iff: "\\leftrightarrow",
};

const APPLY: Record<Kind, (a: boolean, b: boolean) => boolean> = {
  and: (a, b) => a && b,
  or: (a, b) => a || b,
  implies: (a, b) => !a || b,
  iff: (a, b) => a === b,
};

const mention = (...ss: Sentence[]) => [...new Set(ss.flatMap((s) => s.letters))].sort() as Name[];

export const letter = (n: Name): Sentence => ({
  tex: n,
  letters: [n],
  value: (w) => {
    const v = w[n];
    if (v === undefined) throw new Error(`No value for ${n}`);
    return v;
  },
  binary: false,
  top: "letter",
  parts: [],
});

export const neg = (s: Sentence): Sentence => ({
  tex: s.binary ? `\\neg(${s.tex})` : `\\neg ${s.tex}`,
  letters: s.letters,
  value: (w) => !s.value(w),
  binary: false,
  top: "not",
  parts: [s],
});

const wrap = (s: Sentence) => (s.binary ? `(${s.tex})` : s.tex);

export const join = (k: Kind, a: Sentence, b: Sentence): Sentence => ({
  tex: `${wrap(a)} ${TEX[k]} ${wrap(b)}`,
  letters: mention(a, b),
  value: (w) => APPLY[k](a.value(w), b.value(w)),
  binary: true,
  top: k,
  parts: [a, b],
});

export const and = (a: Sentence, b: Sentence) => join("and", a, b);
export const or = (a: Sentence, b: Sentence) => join("or", a, b);
export const implies = (a: Sentence, b: Sentence) => join("implies", a, b);
export const iff = (a: Sentence, b: Sentence) => join("iff", a, b);

/** A letter, negated or not. */
export const literal = (n: Name, negated: boolean) => (negated ? neg(letter(n)) : letter(n));

/** How wide a formula is on screen: each command counts as one character, braces as none. */
export const visible = (tex: string) =>
  tex.replace(/\\[a-zA-Z]+/g, "x").replace(/[{}]/g, "").length;

/** Every world over some letters, in the standard order: all true first, the last letter alternating. */
export function worlds(names: readonly Name[]): World[] {
  const out: World[] = [];
  for (let k = 0; k < 2 ** names.length; k++) {
    const w: World = {};
    names.forEach((n, i) => {
      w[n] = ((k >> (names.length - 1 - i)) & 1) === 0;
    });
    out.push(w);
  }
  return out;
}

/** The rows, numbered from 1, in which a test holds. */
export const rowsWhere = (names: readonly Name[], test: (w: World) => boolean) =>
  worlds(names).flatMap((w, i) => (test(w) ? [i + 1] : []));

/** "row $3$", "rows $2$ and $6$", "rows $1$, $4$ and $7$". */
export function rowWords(ns: number[]): string {
  if (ns.length === 1) return `row $${ns[0]}$`;
  const typed = ns.map((n) => `$${n}$`);
  return `rows ${typed.slice(0, -1).join(", ")} and ${typed.at(-1)}`;
}

/** "$P$ true, $Q$ false and $R$ true", as the questions name a row. */
export function worldWords(w: World, names: readonly Name[]): string {
  const bits = names.map((n) => `$${n}$ ${w[n] ? "true" : "false"}`);
  return bits.length === 1 ? bits[0] : `${bits.slice(0, -1).join(", ")} and ${bits.at(-1)}`;
}

/**
 * A random sentence with a given number of binary connectives, whose
 * leaves use every one of the given letters at least once, where there
 * are enough leaves for that.
 */
export function sentence(
  rng: Rng,
  names: readonly Name[],
  size: number,
  kinds: readonly Kind[] = ["and", "or", "implies"],
): Sentence {
  const leaves = size + 1;
  const pool = rng.shuffle(names);
  const chosen: Name[] = [];
  for (let i = 0; i < leaves; i++) chosen.push(i < pool.length ? pool[i] : rng.pick(names));
  const order = rng.shuffle(chosen);
  let at = 0;
  const build = (n: number): Sentence => {
    if (n === 0) {
      const name = order[at++];
      return literal(name, rng.next() < 0.3);
    }
    const left = rng.int(0, n - 1);
    const s = join(rng.pick(kinds), build(left), build(n - 1 - left));
    return rng.next() < 0.15 ? neg(s) : s;
  };
  return build(size);
}

/** Draws until a pick passes, so a generator never loops for long on a rare case. */
export function draw<T>(make: () => T, ok: (t: T) => boolean, tries = 2000): T {
  for (let i = 0; i < tries; i++) {
    const t = make();
    if (ok(t)) return t;
  }
  throw new Error("No draw passed in time");
}

export type Verdict = "tautology" | "contradiction" | "contingent";

/** Which of the three kinds a sentence is, from its own column. */
export function kindOf(s: Sentence): Verdict {
  const col = worlds(s.letters).map((w) => s.value(w));
  if (col.every(Boolean)) return "tautology";
  if (col.every((x) => !x)) return "contradiction";
  return "contingent";
}

/** Whether two sentences agree in every row over the letters of both. */
export function sameColumn(a: Sentence, b: Sentence): boolean {
  return worlds(mention(a, b)).every((w) => a.value(w) === b.value(w));
}

export const lettersOf = (...ss: Sentence[]) => mention(...ss);
