/**
 * Generators for Foundations 9's relations: counting the pairs of a
 * relation and placing a pair against its converse, the three properties
 * and the closures they demand, equivalence classes, partitions,
 * congruence and orders. Each works its answer out by the method the lesson
 * teaches; the independent solvers check every variant by brute force from
 * the question as written.
 */
import type { Generator, VariantBody } from "../types";
import type { Rng } from "../random";
import { choose, each, integer, range } from "../foundations-1/shared";
import { draw } from "../foundations-7/sentences";
import { setTex } from "./sets";

type Pair = [number, number];

const key = ([a, b]: Pair) => `${a},${b}`;
const pairTex = ([a, b]: Pair) => `(${a}, ${b})`;
/** Pairs, each as its own formula: "$(1, 2)$, $(2, 3)$ and $(3, 1)$". */
const pairList = (ps: Pair[]) => each(ps.map(pairTex));
const has = (ps: Pair[], p: Pair) => ps.some((q) => key(q) === key(p));
const byPair = (x: Pair, y: Pair) => x[0] - y[0] || x[1] - y[1];

// ---------------------------------------------------------------------------
// Relations

type Rule = { says: string; holds: (a: number, b: number) => boolean };

function rule(rng: Rng, n: number): Rule {
  switch (rng.int(0, 6)) {
    case 0:
      return { says: "$a \\mid b$", holds: (a, b) => b % a === 0 };
    case 1:
      return { says: "$a < b$", holds: (a, b) => a < b };
    case 2:
      return { says: "$a \\le b$", holds: (a, b) => a <= b };
    case 3:
      return { says: "$a + b$ is even", holds: (a, b) => (a + b) % 2 === 0 };
    case 4:
      return { says: "$|a - b| = 1$", holds: (a, b) => Math.abs(a - b) === 1 };
    case 5: {
      const s = rng.int(3, 2 * n - 1);
      return { says: `$a + b = ${s}$`, holds: (a, b) => a + b === s };
    }
    default:
      return { says: "$b = 2a$", holds: (a, b) => b === 2 * a };
  }
}

const WHERE = {
  converse: "In $R^{-1}$ only",
  relation: "In $R$ only",
  both: "In both $R$ and $R^{-1}$",
  neither: "In neither",
};
const WHERE_OPTIONS = [WHERE.converse, WHERE.relation, WHERE.both, WHERE.neither];

export const RELATIONS: Record<string, Generator> = {
  "f9.relations.count": {
    version: "1",
    make(rng) {
      const { n, r, counts } = draw(
        () => {
          const n = rng.int(4, 9);
          const r = rule(rng, n);
          return {
            n,
            r,
            counts: range(1, n).map((a) => range(1, n).filter((b) => r.holds(a, b)).length),
          };
        },
        (x) => x.counts.some((c) => c > 0) && !(x.n === 6 && x.r.says === "$a \\mid b$"),
      );
      const total = counts.reduce((s, c) => s + c, 0);
      return {
        prompt: `On $\\set{1, 2, \\ldots, ${n}}$, let $a \\mathrel{R} b$ mean ${r.says}. How many pairs are in $R$?`,
        answer: integer(total),
        hints: [
          `Go row by row. For each $a$, count the $b$ from $1$ to $${n}$ for which ${r.says}.`,
        ],
        solution: `Row by row, for $a = 1$ up to $a = ${n}$, the number of $b$ for which ${r.says} is ${each(counts)}. So there are $${total}$ pairs.`,
        params: { n, rule: r.says },
      };
    },
  },

  "f9.relations.where": {
    version: "1",
    make(rng) {
      const target = rng.pick(WHERE_OPTIONS);
      const { R, q } = draw(
        () => {
          const R = rng
            .shuffle(range(1, 16).map((i): Pair => [Math.ceil(i / 4), ((i - 1) % 4) + 1]))
            .slice(0, 3)
            .sort(byPair);
          const q: Pair = [rng.int(1, 4), rng.int(1, 4)];
          return { R, q };
        },
        ({ R, q }) => {
          const inR = has(R, q);
          const inC = has(R, [q[1], q[0]]);
          const where =
            inR && inC ? WHERE.both : inR ? WHERE.relation : inC ? WHERE.converse : WHERE.neither;
          return (
            q[0] !== q[1] &&
            where === target &&
            !(R.map(key).join("|") === "1,2|2,3|3,3" && key(q) === "3,2")
          );
        },
      );
      const inR = has(R, q);
      const inC = has(R, [q[1], q[0]]);
      const turned = pairTex([q[1], q[0]]);
      return {
        prompt: `Let $R = \\set{${R.map(pairTex).join(", ")}}$. Where is the pair $${pairTex(q)}$?`,
        answer: choose(WHERE_OPTIONS, target),
        hints: [`$${pairTex(q)}$ is in $R^{-1}$ exactly when $${turned}$ is in $R$.`],
        solution: `**${target}.** $${pairTex(q)}$ ${inR ? "is" : "is not"} one of the pairs of $R$. It is in $R^{-1}$ exactly when $${turned}$ is in $R$, which it ${inC ? "is" : "is not"}.`,
        params: { R: R.map(key).join("|"), q: key(q) },
      };
    },
  },
};

// ---------------------------------------------------------------------------
// Reflexive, symmetric and transitive

const FOUR = range(1, 4);
const DIAGONAL = FOUR.map((a): Pair => [a, a]);

type Profile = { reflexive?: number; symmetric?: Pair; transitive?: [number, number, number] };

/** Each property's first counterexample, or nothing where it holds. */
function profile(R: Pair[]): Profile {
  const out: Profile = {};
  out.reflexive = FOUR.find((a) => !has(R, [a, a]));
  for (const p of R) if (!out.symmetric && !has(R, [p[1], p[0]])) out.symmetric = p;
  for (const [a, b] of R)
    for (const [c, d] of R)
      if (!out.transitive && b === c && !has(R, [a, d])) out.transitive = [a, b, d];
  return out;
}

export const PROFILES = {
  all: "Reflexive, symmetric and transitive",
  notTransitive: "Reflexive and symmetric, but not transitive",
  notSymmetric: "Reflexive and transitive, but not symmetric",
  notReflexive: "Symmetric and transitive, but not reflexive",
};
const PROFILE_OPTIONS = [
  PROFILES.all,
  PROFILES.notTransitive,
  PROFILES.notSymmetric,
  PROFILES.notReflexive,
];

/** All pairs within the blocks: the equivalence relation the blocks make. */
const sameBlock = (blocks: number[][]): Pair[] =>
  blocks.flatMap((b) => b.flatMap((x) => b.map((y): Pair => [x, y])));

/** The members of {1, ..., n}, cut at random into blocks. */
function blocksOf(rng: Rng, members: number[]): number[][] {
  const blocks: number[][] = [];
  for (const m of rng.shuffle(members)) {
    const i = rng.int(0, blocks.length);
    if (i === blocks.length) blocks.push([m]);
    else blocks[i].push(m);
  }
  return blocks.map((b) => b.sort((x, y) => x - y)).sort((x, y) => x[0] - y[0]);
}

function relationWith(rng: Rng, target: string): Pair[] {
  const [a, b, c] = rng.shuffle(FOUR);
  switch (target) {
    case PROFILES.all:
      return sameBlock(blocksOf(rng, FOUR));
    case PROFILES.notTransitive:
      // Two mirror pairs that share a member, with no short cut between the others.
      return [...DIAGONAL, [a, b], [b, a], [b, c], [c, b]];
    case PROFILES.notSymmetric: {
      const chains: Pair[][] = [
        [[a, b]],
        [
          [a, b],
          [a, c],
        ],
        [
          [a, c],
          [b, c],
        ],
        [
          [a, b],
          [b, c],
          [a, c],
        ],
      ];
      return [...DIAGONAL, ...rng.pick(chains)];
    }
    default: {
      // An equivalence relation on some of the members, leaving the rest out.
      const inside = [a, b, c].slice(0, rng.int(1, 3));
      return sameBlock(blocksOf(rng, inside));
    }
  }
}

/** The fewest pairs to add to R for a property: its closure, minus R. */
function closure(R: Pair[], property: string): Pair[] {
  let out = [...R];
  if (property === "reflexive") out = [...out, ...DIAGONAL.filter((p) => !has(out, p))];
  else if (property === "symmetric")
    out = [...out, ...R.map(([x, y]): Pair => [y, x]).filter((p) => !has(R, p))];
  else {
    let grew = true;
    while (grew) {
      grew = false;
      for (const [x, y] of out)
        for (const [z, w] of out)
          if (y === z && !has(out, [x, w])) {
            out = [...out, [x, w]];
            grew = true;
          }
    }
  }
  const unique = new Map(out.map((p) => [key(p), p]));
  return [...unique.values()].filter((p) => !has(R, p)).sort(byPair);
}

/** The option a profile matches, or nothing when it matches none of them. */
function verdictOf(v: Profile): string | undefined {
  const [r, s, t] = [!v.reflexive, !v.symmetric, !v.transitive];
  if (r && s && t) return PROFILES.all;
  if (r && s) return PROFILES.notTransitive;
  if (r && t) return PROFILES.notSymmetric;
  if (s && t) return PROFILES.notReflexive;
  return undefined;
}

const describe = (R: Pair[]) => {
  const all = DIAGONAL.every((p) => has(R, p));
  const off = R.filter(([x, y]) => x !== y).sort(byPair);
  if (all)
    return off.length
      ? `every pair $(a, a)$ together with ${pairList(off)}`
      : "every pair $(a, a)$";
  return pairList([...R].sort(byPair));
};

export const PROPERTIES: Record<string, Generator> = {
  "f9.properties.profile": {
    version: "1",
    make(rng) {
      const target = rng.pick(PROFILE_OPTIONS);
      const R = draw(
        () => relationWith(rng, target),
        (r) =>
          r.length > 0 &&
          describe(r) !== "every pair $(a, a)$ together with $(1, 2)$, $(2, 3)$ and $(1, 3)$",
      );
      const v = profile(R);
      const right = verdictOf(v);
      if (right !== target) throw new Error(`Drew ${right} for ${target}`);
      const reasons = [
        v.reflexive
          ? `$(${v.reflexive}, ${v.reflexive})$ is missing, so it is not reflexive.`
          : "Every $(a, a)$ is there.",
        v.symmetric
          ? `$${pairTex(v.symmetric)}$ is there but $${pairTex([v.symmetric[1], v.symmetric[0]])}$ is not, so it is not symmetric.`
          : "Every pair comes with its reverse, so it is symmetric.",
        v.transitive
          ? `$${pairTex([v.transitive[0], v.transitive[1]])}$ and $${pairTex([v.transitive[1], v.transitive[2]])}$ are there but $${pairTex([v.transitive[0], v.transitive[2]])}$ is not, so it is not transitive.`
          : "Every chain of two pairs has its short cut, so it is transitive.",
      ];
      return {
        prompt: `On $\\set{1, 2, 3, 4}$, the relation $R$ is made up of ${describe(R)}, and no other pairs. Which properties has $R$?`,
        answer: choose(PROFILE_OPTIONS, right),
        hints: [
          "Check each property in turn: the whole diagonal, a reverse for every pair, a short cut for every chain.",
        ],
        solution: `**${right}.** ${reasons.join(" ")}`,
        params: { R: R.map(key).sort().join("|") },
      };
    },
  },

  "f9.properties.closure": {
    version: "1",
    make(rng) {
      const { R, property, added } = draw(
        () => {
          const property = rng.pick(["reflexive", "symmetric", "transitive"]);
          const all = range(1, 16).map((i): Pair => [Math.ceil(i / 4), ((i - 1) % 4) + 1]);
          const R = rng.shuffle(all).slice(0, rng.int(2, 4)).sort(byPair);
          return { R, property, added: closure(R, property) };
        },
        (x) =>
          x.added.length > 0 &&
          !(x.property === "transitive" && x.R.map(key).join("|") === "1,2|2,3|3,1"),
      );
      const m = added.length;
      let solution: string;
      if (property === "reflexive") {
        const k = 4 - m;
        solution = `A reflexive relation needs every pair $(a, a)$. $R$ has $${k}$ of the $4$, so the ${m === 1 ? "one" : "ones"} missing, ${pairList(added)}, must be added: $${m}$ ${m === 1 ? "pair" : "pairs"}.`;
      } else if (property === "symmetric") {
        solution = `A symmetric relation needs the reverse of every pair. The reverses missing from $R$ are ${pairList(added)}, and adding them is enough, so $${m}$ ${m === 1 ? "pair" : "pairs"} must be added.`;
      } else {
        solution = `A transitive relation needs the short cut of every chain of two pairs, and then of every new chain. Adding short cuts until none is missing adds ${pairList(added)}, and the result is transitive. So $${m}$ ${m === 1 ? "pair" : "pairs"} must be added.`;
      }
      return {
        prompt: `On $\\set{1, 2, 3, 4}$, the relation $R$ has just the pairs ${pairList(R)}. What is the least number of pairs that must be added to make $R$ ${property}?`,
        answer: integer(m),
        hints: [
          property === "reflexive"
            ? "Which pairs $(a, a)$ are missing?"
            : property === "symmetric"
              ? "Which pairs lack their reverse?"
              : "Follow the pairs as arrows. Which journeys of two or more steps have no direct pair?",
        ],
        solution,
        params: { R: R.map(key).join("|"), property },
      };
    },
  },
};

// ---------------------------------------------------------------------------
// Equivalence relations

const digitSum = (n: number) =>
  String(n)
    .split("")
    .reduce((s, d) => s + Number(d), 0);

export const EQUIVALENCE_CLASSES: Record<string, Generator> = {
  "f9.equivalence.class-size": {
    version: "1",
    make(rng): VariantBody {
      const kind = rng.int(0, 3);
      if (kind === 0) {
        const { N, n, x } = draw(
          () => {
            const N = rng.int(20, 60);
            return { N, n: rng.int(3, 9), x: rng.int(1, N) };
          },
          (v) => !(v.N === 30 && v.n === 4 && v.x === 7),
        );
        const r = x % n;
        const first = r === 0 ? n : r;
        const c = Math.floor((N - first) / n) + 1;
        const last = first + (c - 1) * n;
        return {
          prompt: `On $\\set{1, 2, \\ldots, ${N}}$, let $a \\sim b$ mean $a$ and $b$ leave the same remainder on division by $${n}$. How many members has $[${x}]$?`,
          answer: integer(c),
          hints: [
            `$[${x}]$ holds the numbers that leave the same remainder as $${x}$. What is that remainder?`,
          ],
          solution: `$${x}$ leaves remainder $${r}$ on division by $${n}$, so $[${x}]$ is the numbers from $1$ to $${N}$ that leave remainder $${r}$. They run from $${first}$ to $${last}$ in steps of $${n}$, which makes $${c}$.`,
          params: { kind, N, n, x },
        };
      }
      if (kind === 1) {
        const N = rng.int(25, 99);
        const x = rng.int(1, N);
        const d = x % 10;
        const first = d === 0 ? 10 : d;
        const c = Math.floor((N - first) / 10) + 1;
        return {
          prompt: `On $\\set{1, 2, \\ldots, ${N}}$, let $a \\sim b$ mean $a$ and $b$ have the same last digit. How many members has $[${x}]$?`,
          answer: integer(c),
          hints: [`$[${x}]$ holds the numbers ending in the same digit as $${x}$.`],
          solution: `The members of $[${x}]$ end in $${d}$. They run from $${first}$ to $${first + (c - 1) * 10}$ in steps of $10$, which makes $${c}$.`,
          params: { kind, N, x },
        };
      }
      if (kind === 2) {
        const N = rng.int(15, 150);
        const x = rng.int(1, N);
        const k = String(x).length;
        const lo = k === 1 ? 1 : 10 ** (k - 1);
        const hi = Math.min(N, 10 ** k - 1);
        const c = hi - lo + 1;
        return {
          prompt: `On $\\set{1, 2, \\ldots, ${N}}$, let $a \\sim b$ mean $a$ and $b$ have the same number of digits. How many members has $[${x}]$?`,
          answer: integer(c),
          hints: [`$[${x}]$ holds the numbers up to $${N}$ with as many digits as $${x}$.`],
          solution: `$${x}$ has $${k}$ ${k === 1 ? "digit" : "digits"}, so $[${x}]$ is the numbers from $${lo}$ to $${hi}$, which makes $${hi} - ${lo} + 1 = ${c}$.`,
          params: { kind, N, x },
        };
      }
      const N = rng.int(20, 60);
      const x = rng.int(1, N);
      const s = digitSum(x);
      const members = range(1, N).filter((y) => digitSum(y) === s);
      return {
        prompt: `On $\\set{1, 2, \\ldots, ${N}}$, let $a \\sim b$ mean $a$ and $b$ have the same sum of digits. How many members has $[${x}]$?`,
        answer: integer(members.length),
        hints: [
          `Work out the digit sum of $${x}$, then list the numbers up to $${N}$ with the same sum.`,
        ],
        solution: `$${x}$ has digit sum $${s}$. The numbers up to $${N}$ with digit sum $${s}$ are ${each(members)}, which makes $${members.length}$.`,
        params: { kind, N, x },
      };
    },
  },

  "f9.equivalence.fractions": {
    version: "1",
    make(rng): VariantBody {
      const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
      const { p, q } = draw(
        () => ({ p: rng.int(1, 12), q: rng.int(2, 12) }),
        (f) => f.p % f.q !== 0,
      );
      const g = gcd(p, q);
      const [p1, q1] = [p / g, q / g];
      const lowest =
        g === 1
          ? `$\\frac{${p}}{${q}}$ is in lowest terms.`
          : `In lowest terms $\\frac{${p}}{${q}} = \\frac{${p1}}{${q1}}$.`;
      if (rng.next() < 0.6) {
        const m = draw(
          () => rng.int(2, 12),
          (k) => q1 * k !== q && q1 * k <= 60 && !(p === 6 && q === 8 && q1 * k === 20),
        );
        const d = q1 * m;
        return {
          prompt: `Under equivalence of fractions, the class of $\\frac{${p}}{${q}}$ has a member with denominator $${d}$. What is its numerator?`,
          answer: integer(p1 * m),
          hints: [
            `Write $\\frac{${p}}{${q}}$ in lowest terms first. How do you get from its denominator to $${d}$?`,
          ],
          solution: `${lowest} Multiplying top and bottom by $${m}$ gives $\\frac{${p1 * m}}{${d}}$, so the numerator is $${p1 * m}$.`,
          params: { p, q, d },
        };
      }
      const D = rng.int(20, 100);
      const c = Math.floor(D / q1);
      return {
        prompt: `Under equivalence of fractions, how many members of the class of $\\frac{${p}}{${q}}$ have a denominator from $1$ to $${D}$?`,
        answer: integer(c),
        hints: [
          `Write $\\frac{${p}}{${q}}$ in lowest terms. Which denominators can a fraction equal to it have?`,
        ],
        solution: `${lowest} A fraction with a whole-number denominator equals it exactly when the denominator is a multiple of $${q1}$, and then its numerator is fixed. From $1$ to $${D}$ there are $${c}$ multiples of $${q1}$, so $${c}$ members.`,
        params: { p, q, D },
      };
    },
  },
};

// ---------------------------------------------------------------------------
// Partitions

export const CHECKS = {
  overlap: "No, two blocks overlap",
  partition: "Yes, they form a partition",
  missing: "No, a member is in no block",
  empty: "No, a block is empty",
};
const CHECK_OPTIONS = [CHECKS.overlap, CHECKS.partition, CHECKS.missing, CHECKS.empty];

const blockList = (blocks: number[][]) => each(blocks.map(setTex));

export const PARTITIONS: Record<string, Generator> = {
  "f9.partitions.check": {
    version: "1",
    make(rng) {
      const n = rng.int(5, 9);
      const fault = rng.pick(CHECK_OPTIONS);
      const base = draw(
        () => blocksOf(rng, range(1, n)),
        (b) => b.length >= 2 && b.length <= 4,
      );
      const blocks = base.map((b) => [...b]);
      let note: string;
      if (fault === CHECKS.overlap) {
        const [i, j] = rng.shuffle(range(0, blocks.length - 1));
        const x = rng.pick(blocks[i]);
        blocks[j] = [...blocks[j], x].sort((u, v) => u - v);
        note = `$${x}$ is in both $${setTex(blocks[i])}$ and $${setTex(blocks[j])}$. Every member is in some block and no block is empty, but a partition needs each member in exactly one.`;
      } else if (fault === CHECKS.missing) {
        // A block of two or more, so that taking one out leaves no block empty.
        const i = rng.pick(range(0, blocks.length - 1).filter((k) => blocks[k].length >= 2));
        const x = rng.pick(blocks[i]);
        blocks[i] = blocks[i].filter((m) => m !== x);
        note = `$${x}$ is in no block. No block is empty and no two overlap, but the blocks must cover every member.`;
      } else if (fault === CHECKS.empty) {
        blocks.splice(rng.int(0, blocks.length), 0, []);
        note =
          "One block is $\\varnothing$. Every member is in exactly one block, but a partition has no empty block.";
      } else {
        note = `No block is empty, and each of $1$ to $${n}$ is in exactly one block.`;
      }
      return {
        prompt: `Do the blocks ${blockList(blocks)} form a partition of $${setTex(range(1, n))}$?`,
        answer: choose(CHECK_OPTIONS, fault),
        hints: ["Check that each member is in exactly one block, and that no block is empty."],
        solution: `**${fault}.** ${note}`,
        params: { n, blocks: blocks.map((b) => b.join(",")).join("|") },
      };
    },
  },

  "f9.partitions.pairs": {
    version: "1",
    make(rng): VariantBody {
      const pairsIn = 'How many ordered pairs are in the relation "is in the same block as"?';
      if (rng.next() < 0.6) {
        const { n, blocks } = draw(
          () => {
            const n = rng.int(4, 9);
            return { n, blocks: blocksOf(rng, range(1, n)) };
          },
          (x) =>
            x.blocks.length >= 2 &&
            x.blocks.length <= 4 &&
            x.blocks.map((b) => b.join(",")).join("|") !== "1,2,3|4,5|6",
        );
        const sizes = blocks.map((b) => b.length);
        const total = sizes.reduce((s, k) => s + k * k, 0);
        return {
          prompt: `The blocks ${blockList(blocks)} partition $${setTex(range(1, n))}$. ${pairsIn}`,
          answer: integer(total),
          hints: [
            "Two members are related when they share a block. A block of $k$ members gives $k \\times k$ ordered pairs.",
          ],
          solution: `A block of $k$ members gives $k \\times k$ ordered pairs, each member with itself included. So the blocks give $${sizes.map((k) => k * k).join(" + ")} = ${total}$ pairs.`,
          params: { n, blocks: blocks.map((b) => b.join(",")).join("|") },
        };
      }
      const sizes = Array.from({ length: rng.int(2, 4) }, () => rng.int(1, 8)).sort(
        (a, b) => b - a,
      );
      const N = sizes.reduce((s, k) => s + k, 0);
      const total = sizes.reduce((s, k) => s + k * k, 0);
      return {
        prompt: `A partition of a set of $${N}$ members has blocks of sizes ${each(sizes)}. ${pairsIn}`,
        answer: integer(total),
        hints: ["A block of $k$ members gives $k \\times k$ ordered pairs."],
        solution: `A block of $k$ members gives $k \\times k$ ordered pairs, each member with itself included. So the blocks give $${sizes.map((k) => k * k).join(" + ")} = ${total}$ pairs.`,
        params: { sizes: sizes.join(",") },
      };
    },
  },
};

// ---------------------------------------------------------------------------
// Congruence

const mod = (a: number, n: number) => ((a % n) + n) % n;
const signed = (k: number) => (k < 0 ? `(${k})` : String(k));

function modPow(a: number, k: number, m: number): number {
  let result = 1 % m;
  let base = a % m;
  let e = k;
  while (e > 0) {
    if (e % 2 === 1) result = (result * base) % m;
    base = (base * base) % m;
    e = Math.floor(e / 2);
  }
  return result;
}

export const CONGRUENCE: Record<string, Generator> = {
  "f9.congruence.reduce": {
    version: "1",
    make(rng): VariantBody {
      const n = rng.int(3, 13);
      const ask = (tex: string) =>
        `Which of $0, 1, \\ldots, ${n - 1}$ is $${tex}$ congruent to modulo $${n}$?`;
      const kind = rng.int(0, 3);
      if (kind === 0) {
        const x = draw(
          () => rng.int(-200, 500),
          (v) => (v < 0 || v >= n) && !(v === -30 && n === 7),
        );
        const r = mod(x, n);
        const q = (x - r) / n;
        return {
          prompt: ask(String(x)),
          answer: integer(r),
          hints: [`Find the multiple of $${n}$ at or just below $${x}$.`],
          solution: `$${q * n}$ is the multiple of $${n}$ at or just below $${x}$, and $${x} = ${signed(q)} \\times ${n} + ${r}$. So $${x} \\equiv ${r} \\pmod{${n}}$.`,
          params: { n, x },
        };
      }
      const [a, b] =
        kind === 2 ? [rng.int(12, 99), rng.int(12, 99)] : [rng.int(20, 999), rng.int(20, 999)];
      const op = ["", "+", "\\times", "-"][kind];
      const value = kind === 1 ? a + b : kind === 2 ? a * b : a - b;
      const [ra, rb] = [mod(a, n), mod(b, n)];
      const reduced = kind === 1 ? ra + rb : kind === 2 ? ra * rb : ra - rb;
      const r = mod(value, n);
      return {
        prompt: ask(`${a} ${op} ${b}`),
        answer: integer(r),
        hints: [`Reduce each number modulo $${n}$ first.`],
        solution: `Reduce each number first: $${a} \\equiv ${ra}$ and $${b} \\equiv ${rb}$ modulo $${n}$. So $${a} ${op} ${b} \\equiv ${ra} ${op} ${rb} = ${reduced}$, and $${reduced} \\equiv ${r} \\pmod{${n}}$.`,
        params: { n, a, b, op: kind },
      };
    },
  },

  "f9.congruence.power": {
    version: "1",
    make(rng): VariantBody {
      const lastDigit = rng.next() < 0.5;
      const { a, k, m, seq } = draw(
        () => {
          const a = lastDigit ? rng.pick([2, 3, 4, 7, 8, 9]) : rng.int(2, 12);
          const m = lastDigit ? 10 : rng.int(3, 13);
          // The remainders of a^1, a^2, ... until one comes round again.
          const seq: number[] = [];
          for (let v = a % m; !seq.includes(v); v = (v * a) % m) seq.push(v);
          return { a, k: rng.int(10, lastDigit ? 200 : 120), m, seq };
        },
        (x) => {
          // A cycle of two or more, never reaching 0, so there is a pattern to find.
          const back = x.seq.indexOf((x.seq.at(-1)! * x.a) % x.m);
          return (
            x.seq.length - back >= 2 &&
            !x.seq.includes(0) &&
            !(lastDigit && x.a === 7 && x.k === 100)
          );
        },
      );
      const v = (seq.at(-1)! * a) % m;
      const i = seq.indexOf(v) + 1;
      const j = seq.length + 1;
      const p = j - i;
      const idx = k < i ? k : i + ((k - i) % p);
      const r = modPow(a, k, m);
      const what = lastDigit ? "last digit" : "remainder";
      const prompt = lastDigit
        ? `What is the last digit of $${a}^{${k}}$?`
        : `What remainder does $${a}^{${k}}$ leave on division by $${m}$?`;
      return {
        prompt,
        answer: integer(r),
        hints: [
          lastDigit
            ? `The last digit is the remainder modulo $10$. Work out the last digits of the first few powers of $${a}$ and look for a cycle.`
            : `Work out the remainders of the first few powers of $${a}$ and look for a cycle.`,
        ],
        solution: `Modulo $${m}$, the powers $${a}^1$ to $${a}^{${j - 1}}$ leave ${each(seq)}, and $${a}^{${j}}$ leaves $${v}$, as $${a}^{${i}}$ did. So from $${a}^{${i}}$ on the remainders go round in a cycle of $${p}$, and $${a}^{${k}}$ leaves the same as $${a}^{${idx}}$. The ${what} is $${r}$.`,
        params: { a, k, m },
      };
    },
  },
};

// ---------------------------------------------------------------------------
// Orders

function factorise(n: number): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  for (let p = 2; n > 1; p++) {
    let e = 0;
    while (n % p === 0) {
      n /= p;
      e++;
    }
    if (e) out.push([p, e]);
  }
  return out;
}

const power = (p: number, e: number) => (e === 1 ? String(p) : `${p}^${e}`);

export const ORDERS: Record<string, Generator> = {
  "f9.orders.incomparable": {
    version: "1",
    make(rng) {
      const { n, x, divs, mults } = draw(
        () => {
          const n = rng.int(10, 40);
          const x = rng.int(2, n);
          const divs = range(1, x).filter((d) => x % d === 0);
          const mults = range(2, Math.floor(n / x)).map((k) => k * x);
          return { n, x, divs, mults };
        },
        (v) => v.n - v.divs.length - v.mults.length >= 1 && !(v.n === 12 && v.x === 4),
      );
      const c = divs.length + mults.length;
      const others = mults.length
        ? `, together with its other multiples up to $${n}$, ${each(mults)}`
        : `, as it has no other multiple up to $${n}$`;
      return {
        prompt: `Ordered by divides, how many members of $\\set{1, 2, \\ldots, ${n}}$ are incomparable with $${x}$?`,
        answer: integer(n - c),
        hints: [
          `A member is comparable with $${x}$ when it divides $${x}$ or is a multiple of $${x}$.`,
        ],
        solution: `The members comparable with $${x}$ are its divisors, ${each(divs)}${others}. That is $${c}$ of the $${n}$, so $${n} - ${c} = ${n - c}$ are incomparable with it.`,
        params: { n, x },
      };
    },
  },

  "f9.orders.hasse-lines": {
    version: "1",
    make(rng): VariantBody {
      if (rng.next() < 0.15) {
        const n = rng.int(2, 6);
        const lines = n * 2 ** (n - 1);
        return {
          prompt: `How many lines has the Hasse diagram of the subsets of a set of $${n}$ members, ordered by $\\subseteq$?`,
          answer: integer(lines),
          hints: ["A line joins two subsets when the bigger has just one more member."],
          solution: `A line joins a subset to the same subset with one more member added. Each of the $${n}$ members can be added to each of the $2^{${n - 1}}$ subsets without it, so there are $${n} \\times 2^{${n - 1}} = ${lines}$ lines.`,
          params: { n },
        };
      }
      const N = draw(
        () => rng.int(6, 200),
        (v) => range(1, v).filter((d) => v % d === 0).length >= 4 && v !== 36,
      );
      const f = factorise(N);
      const terms = f.map(([p, e]) => {
        const others = f.filter(([q]) => q !== p).reduce((s, [, g]) => s * (g + 1), 1);
        return { p, e, others, t: e * others };
      });
      const lines = terms.reduce((s, x) => s + x.t, 0);
      const steps = terms.map((x) => `$${x.e} \\times ${x.others} = ${x.t}$ steps by $${x.p}$`);
      return {
        prompt: `How many lines has the Hasse diagram of the divisors of $${N}$, ordered by divides?`,
        answer: integer(lines),
        hints: [`A line joins $d$ to $dp$ for a prime $p$, when $dp$ still divides $${N}$.`],
        solution: `A line runs from a divisor $d$ up to $dp$ for a prime $p$, with nothing in between. $${N} = ${f.map(([p, e]) => power(p, e)).join(" \\times ")}$. For each prime, the steps up by it number its exponent times the choices of exponent for the other primes: ${steps.length === 1 ? steps[0] : `${steps.slice(0, -1).join(", ")} and ${steps.at(-1)}`}. So there are $${lines}$ lines.`,
        params: { N },
      };
    },
  },
};
