/**
 * Small formulas for the logic generators, each with its LaTeX and its own
 * truth function, so a generator works out its answer without the parser
 * or the truth-table code that the independent solvers use.
 */
import type { Rng } from "./random";

export type Letter = "P" | "Q" | "R";
export type World = Record<Letter, boolean>;

export type Op = "and" | "or" | "implies";

export type Formula = {
  tex: string;
  /** Letters it mentions, in order. */
  letters: Letter[];
  value(w: World): boolean;
  /** Whether it is a binary formula, which needs brackets inside another. */
  binary: boolean;
  /** The connective at the top, for the worked solution. */
  top: Op | "not" | "letter";
  parts: Formula[];
};

const OP_TEX: Record<Op, string> = { and: "\\land", or: "\\lor", implies: "\\to" };
const APPLY: Record<Op, (a: boolean, b: boolean) => boolean> = {
  and: (a, b) => a && b,
  or: (a, b) => a || b,
  implies: (a, b) => !a || b,
};

const mention = (...fs: Formula[]) => [...new Set(fs.flatMap((f) => f.letters))].sort() as Letter[];

export const letter = (name: Letter): Formula => ({
  tex: name,
  letters: [name],
  value: (w) => w[name],
  binary: false,
  top: "letter",
  parts: [],
});

export const not = (f: Formula): Formula => ({
  tex: f.binary ? `\\neg(${f.tex})` : `\\neg ${f.tex}`,
  letters: f.letters,
  value: (w) => !f.value(w),
  binary: false,
  top: "not",
  parts: [f],
});

const wrap = (f: Formula) => (f.binary ? `(${f.tex})` : f.tex);

export const bin = (op: Op, a: Formula, b: Formula): Formula => ({
  tex: `${wrap(a)} ${OP_TEX[op]} ${wrap(b)}`,
  letters: mention(a, b),
  value: (w) => APPLY[op](a.value(w), b.value(w)),
  binary: true,
  top: op,
  parts: [a, b],
});

/** A letter or its negation. */
export const literal = (name: Letter, negated: boolean) =>
  negated ? not(letter(name)) : letter(name);

/** The literals of one letter. */
export const literals = (name: Letter) => [literal(name, false), literal(name, true)];

/** Every world over some letters, in truth-table order: all true first. */
export function worlds(names: readonly Letter[]): World[] {
  const out: World[] = [];
  for (let k = 0; k < 2 ** names.length; k++) {
    const w: World = { P: false, Q: false, R: false };
    names.forEach((n, i) => {
      w[n] = ((k >> (names.length - 1 - i)) & 1) === 0;
    });
    out.push(w);
  }
  return out;
}

/** "$P$ true and $Q$ false", as the questions name a world. */
export const worldText = (w: World, names: readonly Letter[] = ["P", "Q"]) =>
  names.map((n) => `$${n}$ ${w[n] ? "true" : "false"}`).join(" and ");

/**
 * Formulas of one step over P and Q: a literal, or two literals of
 * different letters joined by a connective, either way round, and, for
 * "and" and "or", the negation of such a pair.
 */
export function pool(ops: readonly Op[]): Formula[] {
  const out: Formula[] = [...literals("P"), ...literals("Q")];
  for (const op of ops) {
    for (const p of literals("P")) {
      for (const q of literals("Q")) {
        out.push(bin(op, p, q), bin(op, q, p));
        if (op !== "implies") out.push(not(bin(op, p, q)));
      }
    }
  }
  return out;
}

/** Draws until a pick passes, so a generator never loops for long on a rare case. */
export function draw<T>(rng: Rng, make: () => T, ok: (t: T) => boolean, tries = 500): T {
  for (let i = 0; i < tries; i++) {
    const t = make();
    if (ok(t)) return t;
  }
  throw new Error("No draw passed in time");
}

export const truth = (b: boolean) => (b ? "true" : "false");

const JOIN: Record<Op, string> = {
  and: "A conjunction is true only when both parts are",
  or: "A disjunction is true when at least one part is",
  implies: "A conditional is false only when its first part is true and its second false",
};

/**
 * How a formula's value is worked out in one world, part by part, ending
 * with its value in bold: "$\neg P$ is false and $Q$ is true. A conjunction
 * is true only when both parts are, so $\neg P \land Q$ is **false**."
 */
export function workOut(f: Formula, w: World): string {
  const inner = f.top === "not" && f.parts[0].binary ? f.parts[0] : f;
  const [a, b] = inner.parts;
  const parts = inner.binary
    ? `$${a.tex}$ is ${truth(a.value(w))} and $${b.tex}$ is ${truth(b.value(w))}. ${JOIN[inner.top as Op]}, so $${inner.tex}$ is `
    : "";
  if (inner === f) {
    return inner.binary
      ? `${parts}**${truth(f.value(w))}**.`
      : `$${f.tex}$ is **${truth(f.value(w))}**.`;
  }
  return `${parts}${truth(inner.value(w))}, and its negation $${f.tex}$ is **${truth(f.value(w))}**.`;
}

// ---------------------------------------------------------------------------
// Arguments over P and Q

/** The four worlds over P and Q, as the world-choice questions list them. */
export const WORLD_OPTIONS = worlds(["P", "Q"]).map((w) => worldText(w));

const premiseWorlds = (a: Formula, b: Formula) =>
  worlds(["P", "Q"]).filter((w) => a.value(w) && b.value(w));

/** Two different premises from a pool, at least one a conditional where asked. */
function premises(rng: Rng, from: Formula[], conditional: boolean) {
  const [a, b] = rng.shuffle(from).slice(0, 2);
  return { a, b, fits: !conditional || a.top === "implies" || b.top === "implies" };
}

/**
 * Two premises from which exactly one of a question's fixed options follows
 * validly, neither premise being that option itself.
 */
export function followsValidly(
  rng: Rng,
  options: Formula[],
  ops: readonly Op[],
  conditional: boolean,
) {
  const from = pool(ops);
  return draw(
    rng,
    () => {
      const { a, b, fits } = premises(rng, from, conditional);
      const ws = premiseWorlds(a, b);
      const right = options.filter((o) => ws.every((w) => o.value(w)));
      return { a, b, fits, ws, right };
    },
    ({ a, b, fits, ws, right }) =>
      fits &&
      ws.length > 0 &&
      right.length === 1 &&
      a.tex !== right[0].tex &&
      b.tex !== right[0].tex,
  );
}

/**
 * Two premises and a conclusion over P and Q with exactly one world that
 * makes both premises true and the conclusion false.
 */
export function counterWorld(rng: Rng, ops: readonly Op[], conditional: boolean) {
  const from = pool(ops);
  return draw(
    rng,
    () => {
      const { a, b, fits } = premises(rng, from, conditional);
      const c = rng.pick(from);
      const bad = premiseWorlds(a, b).filter((w) => !c.value(w));
      return { a, b, c, fits, bad };
    },
    ({ a, b, c, fits, bad }) => fits && bad.length === 1 && c.tex !== a.tex && c.tex !== b.tex,
  );
}
