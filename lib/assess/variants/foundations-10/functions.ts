/**
 * Generators for Foundations 10's functions: counting functions and
 * checking a set of pairs, ranges, injections, surjections and bijections,
 * composites, inverses, and images and preimages. Each works its answer out
 * from the function it chose, by the method the lesson teaches; the
 * independent solvers check every variant by running through the inputs,
 * or through every function, from the question as written.
 */
import type { Generator } from "../types";
import type { Rng } from "../random";
import { choose, each, integer, range } from "../foundations-1/shared";
import { draw } from "../foundations-7/sentences";
import { setTex } from "../foundations-9/sets";

const LETTERS = "abcdefghijklmnopqrstuvwxyz";

/** k letters in a row, from a, p or u. */
const letters = (rng: Rng, k: number) => {
  const start = rng.pick([0, 15, 20].filter((s) => s + k <= 26));
  return Array.from({ length: k }, (_, i) => LETTERS[start + i]);
};

/** Two small sets, one of numbers from 1 and one of letters, in either order. */
function twoSets(rng: Rng, m: number, n: number) {
  const numbersFirst = rng.next() < 0.6;
  const A = numbersFirst ? range(1, m).map(String) : letters(rng, m);
  const B = numbersFirst ? letters(rng, n) : range(1, n).map(String);
  return { A, B };
}

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

const distinct = (xs: number[]) => [...new Set(xs)].sort((a, b) => a - b);

/** "members" or "member". */
const members = (n: number) => (n === 1 ? "member" : "members");

/** A linear formula as the lessons write it: 3n + 2, 3n - 7, 2n. */
const linear = (a: number, b: number, v: string) => {
  const head = a === 1 ? v : `${a}${v}`;
  return b === 0 ? head : b > 0 ? `${head} + ${b}` : `${head} - ${-b}`;
};

/** A rule of one variable, as TeX and as a function. */
type Rule = { tex: string; f: (x: number) => number };

/** Quadratic and other rules that join inputs, in the letter v. */
function joining(rng: Rng, v: string): Rule {
  const c = rng.int(1, 4);
  return rng.pick<() => Rule>([
    () => ({ tex: `${v}^2`, f: (x) => x * x }),
    () => ({ tex: `${v}^2 - ${c}`, f: (x) => x * x - c }),
    () => ({ tex: `(${v} - ${c})^2`, f: (x) => (x - c) ** 2 }),
    () => ({ tex: `${v}^2 + ${v}`, f: (x) => x * x + x }),
    () => ({ tex: `${v}^2 - 2${v}`, f: (x) => x * x - 2 * x }),
    () => ({ tex: `${v}(${v} - ${c})`, f: (x) => x * (x - c) }),
  ])();
}

/** Every product a × (a − 1) × ... with k factors, as TeX: 5 \times 4 \times 3. */
const falling = (a: number, k: number) =>
  range(0, k - 1)
    .map((i) => a - i)
    .join(" \\times ");

const fallingValue = (a: number, k: number) => range(0, k - 1).reduce((p, i) => p * (a - i), 1);

// ---------------------------------------------------------------------------
// Functions

export const IS_FUNCTION = {
  yes: "Yes",
  missing: "No, as an input has no output",
  many: "No, as an input has two outputs",
  unused: "No, as an output has no input",
};
const IS_FUNCTION_OPTIONS = [
  IS_FUNCTION.yes,
  IS_FUNCTION.missing,
  IS_FUNCTION.many,
  IS_FUNCTION.unused,
];

export const FUNCTIONS: Record<string, Generator> = {
  "f10.functions.count": {
    version: "1",
    make(rng) {
      const { A, B, m, n } = draw(
        () => {
          const m = rng.int(1, 4);
          const n = rng.int(1, 5);
          return { ...twoSets(rng, m, n), m, n };
        },
        (x) =>
          x.n ** x.m <= 625 &&
          x.n ** x.m > 1 &&
          !(x.A.join(",") === "1,2,3" && x.B.join(",") === "a,b,c,d"),
      );
      const total = n ** m;
      return {
        prompt: `How many functions are there from $${setTex(A)}$ to $${setTex(B)}$?`,
        answer: integer(total),
        hints: ["Each input chooses one output, and the choices are made separately."],
        solution: `Each of the $${m}$ ${m === 1 ? "input" : "inputs"} can go to any of the $${n}$ outputs, so there are $${n}^${m} = ${total}$ functions.`,
        params: { A: A.join(","), B: B.join(",") },
      };
    },
  },

  "f10.functions.is-function": {
    version: "1",
    make(rng) {
      const { A, B, pairs, kind, at } = draw(
        () => {
          const A = range(1, rng.int(3, 4));
          const B = ["a", "b", "c"];
          const kind = rng.pick(["yes", "missing", "many"] as const);
          const at = rng.pick(A);
          const pairs: Array<[number, string]> = [];
          for (const a of A) {
            if (kind === "missing" && a === at) continue;
            if (kind === "many" && a === at) {
              const [x, y] = rng.shuffle(B).slice(0, 2).sort();
              pairs.push([a, x], [a, y]);
            } else pairs.push([a, rng.pick(B)]);
          }
          return { A, B, pairs, kind, at };
        },
        (x) =>
          x.pairs.map(([a, b]) => `${a}${b}`).join(",") !== "1b,2a,3b,3c" && x.pairs.length >= 2,
      );
      const written = pairs.map(([a, b]) => `(${a}, ${b})`);
      const right = IS_FUNCTION[kind];
      const outputs = pairs.filter(([a]) => a === at).map(([, b]) => b);
      const unused = B.filter((b) => !pairs.some(([, y]) => y === b));
      const solution =
        kind === "yes"
          ? `**Yes.** Each of ${each(A)} is the first entry of exactly one pair.${unused.length ? ` That $${unused[0]}$ is no input's output does not matter: a function asks nothing of its outputs.` : ""}`
          : kind === "missing"
            ? `**${right}.** $${at}$ is the first entry of no pair, so it has no output.`
            : `**${right}.** $${at}$ is the first entry of $(${at}, ${outputs[0]})$ and of $(${at}, ${outputs[1]})$.`;
      return {
        prompt: `Is the set of pairs ${each(written)} a function from $${setTex(A)}$ to $${setTex(B)}$?`,
        answer: choose(IS_FUNCTION_OPTIONS, right),
        hints: ["Check each input in turn. Is it the first entry of exactly one pair?"],
        solution,
        params: { pairs: pairs.map(([a, b]) => `${a}${b}`).join(","), size: A.length },
      };
    },
  },
};

// ---------------------------------------------------------------------------
// Domain, codomain and range

export const DOMAIN_RANGE: Record<string, Generator> = {
  "f10.domain-range.range-size": {
    version: "1",
    make(rng) {
      const { lo, hi, rule } = draw(
        () => {
          const lo = rng.int(-4, 0);
          const hi = rng.int(Math.max(1, lo + 4), 4);
          const rule = rng.next() < 0.15 ? linearRule(rng, "x") : joining(rng, "x");
          return { lo, hi, rule };
        },
        (x) => !(x.lo === -3 && x.hi === 3 && x.rule.tex === "x^2 - 4"),
      );
      const values = range(lo, hi).map(rule.f);
      const kept = distinct(values);
      return {
        prompt: `Let $f : \\set{${lo}, \\ldots, ${hi}} \\to \\Z$ be $f(x) = ${rule.tex}$. How many members has the range of $f$?`,
        answer: integer(kept.length),
        hints: [
          `Work out $f$ at each of the ${hi - lo + 1} inputs, and count the different values.`,
        ],
        solution: `The values at $${lo}$ to $${hi}$ are ${each(values)}. The different ones are ${each(kept)}, so the range has $${kept.length}$ ${members(kept.length)}.`,
        params: { lo, hi, rule: rule.tex },
      };
    },
  },

  "f10.domain-range.window": {
    version: "1",
    make(rng) {
      const { N, square, a, b } = draw(
        () => ({
          N: rng.int(20, 60),
          square: rng.next() < 0.25,
          a: rng.int(2, 7),
          b: rng.int(-9, 9),
        }),
        (x) => !(x.N === 40 && !x.square && x.a === 3 && x.b === 2) && (!x.square || x.b <= 5),
      );
      const f = square ? (n: number) => n * n + b : (n: number) => a * n + b;
      const tex = square ? (b === 0 ? "n^2" : linear(1, b, "n^2")) : linear(a, b, "n");
      const hit = distinct(range(-60, 60).map(f)).filter((v) => v >= 1 && v <= N);
      const k = hit.length;
      const listedHits =
        square || k <= 4
          ? `${each(hit)}`
          : `$${hit[0]}$, $${hit[1]}$, $${hit[2]}$, and so on up to $${hit[k - 1]}$`;
      return {
        prompt: `How many of the numbers from $1$ to $${N}$ are in the range of $f : \\Z \\to \\Z$ with $f(n) = ${tex}$?`,
        answer: integer(k),
        hints: [
          square
            ? `The outputs are the squares ${b === 0 ? "themselves" : `with $${b}$ added`}. Which of them lie from $1$ to $${N}$?`
            : `The outputs go up in steps of $${a}$. Which of them lie from $1$ to $${N}$?`,
        ],
        solution: `The outputs from $1$ to $${N}$ are ${listedHits}. That is $${k}$ ${k === 1 ? "number" : "numbers"}.`,
        params: { N, rule: tex },
      };
    },
  },
};

/** A rule ax + b, which joins no inputs. */
function linearRule(rng: Rng, v: string): Rule {
  const a = rng.int(2, 3);
  const b = rng.int(-3, 3);
  return { tex: linear(a, b, v), f: (x) => a * x + b };
}

// ---------------------------------------------------------------------------
// Injective functions

export const INJECTIVE: Record<string, Generator> = {
  "f10.injective.count": {
    version: "1",
    make(rng) {
      const { A, B, m, n } = draw(
        () => {
          const m = rng.int(1, 4);
          const n = rng.int(2, 6);
          return { ...twoSets(rng, m, n), m, n };
        },
        (x) =>
          (x.m <= x.n || rng.next() < 0.3) &&
          !(x.A.join(",") === "1,2,3" && x.B.join(",") === "a,b,c,d,e"),
      );
      const total = m > n ? 0 : fallingValue(n, m);
      const solution =
        m > n
          ? `There are more inputs than outputs, so by the pigeonhole principle two inputs must share an output. So there are $0$ injective functions.`
          : m === 1
            ? `With one input, every function is injective, and there are $${n}$ of them, one for each output.`
            : `The first input has $${n}$ choices, and each later one must avoid the outputs already used, so there are $${falling(n, m)} = ${total}$ injective functions.`;
      return {
        prompt: `How many injective functions are there from $${setTex(A)}$ to $${setTex(B)}$?`,
        answer: integer(total),
        hints: [
          `The first input has $${n}$ outputs to choose from. How many does the second have, if it may not repeat the first?`,
        ],
        solution,
        params: { A: A.join(","), B: B.join(",") },
      };
    },
  },

  "f10.injective.remove": {
    version: "1",
    make(rng) {
      const { lo, hi, rule } = draw(
        () => {
          const lo = rng.int(-4, 2);
          const hi = lo + rng.int(4, 9);
          return { lo, hi, rule: joining(rng, "x") };
        },
        (x) => !(x.lo === 0 && x.hi === 8 && x.rule.tex === "(x - 3)^2"),
      );
      const values = range(lo, hi).map(rule.f);
      const k = distinct(values).length;
      const size = hi - lo + 1;
      const gone = size - k;
      const solution =
        gone === 0
          ? `The values at $${lo}$ to $${hi}$ are ${each(values)}, all different. So $f$ is already injective, and $0$ inputs must go.`
          : `The values at $${lo}$ to $${hi}$ are ${each(values)}, which are $${k}$ different outputs. An injective function keeps one input for each, so $${size} - ${k} = ${gone}$ ${gone === 1 ? "input must" : "inputs must"} go.`;
      return {
        prompt: `Let $f(x) = ${rule.tex}$ on the domain $\\set{${lo}, \\ldots, ${hi}}$. At least how many inputs must be removed from the domain to make $f$ injective?`,
        answer: integer(gone),
        hints: ["Keep one input for each output. How many different outputs are there?"],
        solution,
        params: { lo, hi, rule: rule.tex },
      };
    },
  },
};

// ---------------------------------------------------------------------------
// Surjective functions

export const SURJECTIVE: Record<string, Generator> = {
  "f10.surjective.count": {
    version: "1",
    make(rng) {
      const { A, B, m, n } = draw(
        () => {
          const m = rng.int(1, 5);
          const n = rng.int(1, 3);
          return { ...twoSets(rng, m, n), m, n };
        },
        (x) =>
          (x.n <= x.m || rng.next() < 0.2) &&
          !(x.A.join(",") === "1,2,3,4" && x.B.join(",") === "a,b"),
      );
      const total = n > m ? 0 : n === 1 ? 1 : n === 2 ? 2 ** m - 2 : 3 ** m - 3 * 2 ** m + 3;
      const solution =
        n > m
          ? `There are fewer inputs than outputs, so some output is always missed. So there are $0$ surjective functions.`
          : n === 1
            ? `There is only one function, sending everything to the one output, and it is surjective. So the answer is $1$.`
            : n === 2
              ? `There are $2^${m} = ${2 ** m}$ functions in all. Only the two constant functions miss an output, so $${2 ** m} - 2 = ${total}$ are surjective.`
              : `There are $3^${m} = ${3 ** m}$ functions. A function missing a given output goes into the other two, in $2^${m}$ ways, and this counts each constant function twice. So $3 \\times ${2 ** m} - 3 = ${3 * 2 ** m - 3}$ miss some output, and $${3 ** m} - ${3 * 2 ** m - 3} = ${total}$ are surjective.`;
      return {
        prompt: `How many surjective functions are there from $${setTex(A)}$ to $${setTex(B)}$?`,
        answer: integer(total),
        hints: ["Count all the functions, then take away those that miss an output."],
        solution,
        params: { A: A.join(","), B: B.join(",") },
      };
    },
  },

  "f10.surjective.missed": {
    version: "1",
    make(rng) {
      const { N, a } = draw(
        () => {
          const N = rng.int(6, 15);
          return { N, a: rng.int(2, N - 1) };
        },
        (x) => !(x.N === 12 && x.a === 8),
      );
      const outs = distinct(range(0, N - 1).map((n) => (a * n) % N));
      const k = outs.length;
      const missed = N - k;
      return {
        prompt: `Let $f$ send each $n \\in \\set{0, 1, \\ldots, ${N - 1}}$ to the remainder of $${a}n$ on division by $${N}$. How many members of $\\set{0, 1, \\ldots, ${N - 1}}$ are not outputs of $f$?`,
        answer: integer(missed),
        hints: ["Work out the first few outputs. When do they start to repeat?"],
        solution: `The outputs are ${each(outs)}, which is $${k}$ of the $${N}$ members. So $${N} - ${k} = ${missed}$ ${missed === 1 ? "is" : "are"} missed.`,
        params: { N, a },
      };
    },
  },
};

// ---------------------------------------------------------------------------
// Bijective functions

export const SHUFFLE = {
  bijection: "It is a bijection",
  injective: "It is injective but not surjective",
  surjective: "It is surjective but not injective",
  neither: "It is neither injective nor surjective",
};
const SHUFFLE_OPTIONS = [SHUFFLE.bijection, SHUFFLE.injective, SHUFFLE.surjective, SHUFFLE.neither];

export const BIJECTIVE: Record<string, Generator> = {
  "f10.bijective.count": {
    version: "1",
    make(rng) {
      const { A, B, m, n } = draw(
        () => {
          const n = rng.int(1, 6);
          const m = rng.next() < 0.85 ? n : n + rng.pick([-1, 1]);
          return { ...twoSets(rng, m, n), m, n };
        },
        (x) => x.m >= 1 && !(x.A.join(",") === "1,2,3,4" && x.B.join(",") === "a,b,c,d"),
      );
      const total = m === n ? fallingValue(n, n) : 0;
      const solution =
        m !== n
          ? `The sets have $${m}$ and $${n}$ members, and a bijection only joins sets of the same size. So there are $0$ bijections.`
          : n === 1
            ? `The one input must go to the one output, so there is $1$ bijection.`
            : `The inputs take their outputs in turn, from $${n}$ choices, then $${n - 1}$, and so on down to $1$. So there are $${n}! = ${total}$ bijections.`;
      return {
        prompt: `How many bijections are there from $${setTex(A)}$ to $${setTex(B)}$?`,
        answer: integer(total),
        hints: [
          "The first input has a choice of every output. How many are left for the second, and the third?",
        ],
        solution,
        params: { A: A.join(","), B: B.join(",") },
      };
    },
  },

  "f10.bijective.shuffle": {
    version: "1",
    make(rng) {
      const { n, a, b } = draw(
        () => {
          const n = rng.int(5, 12);
          return { n, a: rng.int(2, n - 1), b: rng.int(0, n - 1) };
        },
        (x) => !(x.n === 10 && x.a === 4 && x.b === 3),
      );
      const outs = range(0, n - 1).map((x) => (a * x + b) % n);
      const bijective = gcd(a, n) === 1;
      const lin = linear(a, b, "x");
      const top = `\\set{0, 1, \\ldots, ${n - 1}}`;
      let solution: string;
      if (bijective) {
        solution = `**${SHUFFLE.bijection}.** The outputs for $x = 0$ to $${n - 1}$ are ${each(outs)}, which is every member once.`;
      } else {
        const j = outs.findIndex((v, k) => outs.indexOf(v) !== k);
        const i = outs.indexOf(outs[j]);
        const missing = range(0, n - 1).find((v) => !outs.includes(v))!;
        solution = `**${SHUFFLE.neither}.** The outputs for $x = 0$ to $${n - 1}$ are ${each(outs)}. $f(${i}) = f(${j}) = ${outs[j]}$, so $f$ is not injective, and a function from a finite set to itself that is not injective is not surjective either: $${missing}$ is never reached.`;
      }
      return {
        prompt: `Let $f$ send each $x \\in ${top}$ to the remainder of $${lin}$ on division by $${n}$. Which is true of $f$, as a function from $${top}$ to itself?`,
        answer: choose(SHUFFLE_OPTIONS, bijective ? SHUFFLE.bijection : SHUFFLE.neither),
        hints: [
          "Work out a few outputs and look for a repeat. For a function from a finite set to itself, one property brings the other.",
        ],
        solution,
        params: { n, a, b },
      };
    },
  },
};

// ---------------------------------------------------------------------------
// Composition

/** A rule for composing, in x: 2x + 3, x^2 - 1, 5 - x. */
function simpleRule(rng: Rng): Rule {
  const a = rng.int(2, 4);
  const b = rng.pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]);
  const c = rng.int(1, 4);
  return rng.pick<() => Rule>([
    () => ({ tex: linear(a, b, "x"), f: (x) => a * x + b }),
    () => ({ tex: `${a}x`, f: (x) => a * x }),
    () => ({ tex: "x^2", f: (x) => x * x }),
    () => ({ tex: linear(1, b, "x^2"), f: (x) => x * x + b }),
    () => ({ tex: `${c} - x`, f: (x) => c - x }),
    () => ({ tex: linear(1, b, "x"), f: (x) => x + b }),
  ])();
}

/** A function on {1, ..., 5} as the list of its outputs. */
const outputsOn5 = (rng: Rng) =>
  rng.next() < 0.6 ? rng.shuffle(range(1, 5)) : range(1, 5).map(() => rng.int(1, 5));

export const COMPOSITION: Record<string, Generator> = {
  "f10.composition.value": {
    version: "1",
    make(rng) {
      const { f, g, outer, k } = draw(
        () => ({
          f: simpleRule(rng),
          g: simpleRule(rng),
          outer: rng.pick(["f", "g"] as const),
          k: rng.int(-3, 4),
        }),
        (x) =>
          x.f.tex !== x.g.tex &&
          !(x.f.tex === "2x + 3" && x.g.tex === "x^2 - 1" && x.outer === "g" && x.k === 2),
      );
      const inner = outer === "f" ? "g" : "f";
      const [first, second] = outer === "g" ? [f, g] : [g, f];
      const mid = first.f(k);
      const value = second.f(mid);
      return {
        prompt: `Let $f(x) = ${f.tex}$ and $g(x) = ${g.tex}$. What is $(${outer} \\circ ${inner})(${k})$?`,
        answer: integer(value),
        hints: [
          `$${outer} \\circ ${inner}$ does $${inner}$ first. Work out $${inner}(${k})$, then put it into $${outer}$.`,
        ],
        solution: `$${outer} \\circ ${inner}$ does $${inner}$ first: $${inner}(${k}) = ${mid}$, and then $${outer}(${mid}) = ${value}$.`,
        params: { f: f.tex, g: g.tex, outer, k },
      };
    },
  },

  "f10.composition.agree": {
    version: "1",
    make(rng) {
      const { f, g } = draw(
        () => ({ f: outputsOn5(rng), g: outputsOn5(rng) }),
        (x) => !(x.f.join(",") === "2,3,1,5,4" && x.g.join(",") === "1,3,2,4,5"),
      );
      const at = (h: number[], n: number) => h[n - 1];
      const gf = range(1, 5).map((n) => at(g, at(f, n)));
      const fg = range(1, 5).map((n) => at(f, at(g, n)));
      const same = range(1, 5).filter((n) => gf[n - 1] === fg[n - 1]);
      const k = same.length;
      const where =
        k === 0
          ? "They never agree"
          : k === 5
            ? "They agree at every $n$"
            : `They agree only at ${each(same)}`;
      return {
        prompt: `Functions $f$ and $g$ from $\\set{1, 2, 3, 4, 5}$ to itself send $1, 2, 3, 4, 5$ in turn to $${f.join(", ")}$ under $f$ and to $${g.join(", ")}$ under $g$. For how many $n$ is $g(f(n)) = f(g(n))$?`,
        answer: integer(k),
        hints: ["Go through $n = 1$ to $5$, working out $g(f(n))$ and $f(g(n))$ for each."],
        solution: `For $n = 1$ to $5$, $g(f(n))$ is ${each(gf)} and $f(g(n))$ is ${each(fg)}. ${where}, so the answer is $${k}$.`,
        params: { f: f.join(""), g: g.join("") },
      };
    },
  },
};

// ---------------------------------------------------------------------------
// Inverse functions

export const INVERSES: Record<string, Generator> = {
  "f10.inverses.value": {
    version: "1",
    make(rng) {
      const { a, b, flip, x0 } = draw(
        () => ({
          a: rng.int(2, 9),
          b: rng.pick(range(-15, 15).filter((v) => v !== 0)),
          flip: rng.next() < 0.3,
          x0: rng.int(-9, 9),
        }),
        (x) => !(x.a === 3 && x.b === -7 && !x.flip && x.x0 === 5),
      );
      // ax + b, or b - ax.
      const tex = flip ? `${b} - ${a}x` : linear(a, b, "x");
      const y = flip ? b - a * x0 : a * x0 + b;
      const step = flip ? `$${a}x = ${b - y}$` : `$${a}x = ${y - b}$`;
      return {
        prompt: `Let $f : \\R \\to \\R$ be $f(x) = ${tex}$. What is $f^{-1}(${y})$?`,
        answer: integer(x0),
        hints: [`$f^{-1}(${y})$ is the input that $f$ sends to $${y}$. Solve $${tex} = ${y}$.`],
        solution: `$f^{-1}(${y})$ is the $x$ with $${tex} = ${y}$. That gives ${step}, so $x = ${x0}$. Check, $f(${x0}) = ${y}$.`,
        params: { rule: tex, y },
      };
    },
  },

  "f10.inverses.table": {
    version: "1",
    make(rng) {
      const { n, perm, k, twice } = draw(
        () => {
          const n = rng.int(4, 7);
          return {
            n,
            perm: rng.shuffle(range(1, n)),
            k: rng.int(1, n),
            twice: rng.next() < 0.3,
          };
        },
        (x) =>
          x.perm.some((v, i) => v !== i + 1) &&
          !(x.perm.join(",") === "4,1,6,2,5,3" && x.k === 2 && !x.twice),
      );
      const back = (v: number) => perm.indexOf(v) + 1;
      const j = back(k);
      const i = back(j);
      const answer = twice ? i : j;
      const asked = twice ? `f^{-1}(f^{-1}(${k}))` : `f^{-1}(${k})`;
      const solution = twice
        ? `$f^{-1}(${k}) = ${j}$, since $f(${j}) = ${k}$, and $f^{-1}(${j}) = ${i}$, since $f(${i}) = ${j}$. So the answer is $${i}$.`
        : `The output $${k}$ comes from the input $${j}$, since $f(${j}) = ${k}$. So $f^{-1}(${k}) = ${j}$.`;
      return {
        prompt: `A bijection $f$ from $\\set{1, \\ldots, ${n}}$ to itself sends $${range(1, n).join(", ")}$ in turn to $${perm.join(", ")}$. What is $${asked}$?`,
        answer: integer(answer),
        hints: [
          `$f^{-1}(${k})$ is the input whose output is $${k}$. Find $${k}$ among the outputs.`,
        ],
        solution,
        params: { perm: perm.join(""), k, twice: twice ? 1 : 0 },
      };
    },
  },
};

// ---------------------------------------------------------------------------
// Images and preimages

export const IMAGES: Record<string, Generator> = {
  "f10.images.image": {
    version: "1",
    make(rng) {
      const { rule, S } = draw(
        () => ({
          rule: rng.next() < 0.15 ? linearRule(rng, "n") : joining(rng, "n"),
          S: [...rng.shuffle(range(-4, 5)).slice(0, rng.int(4, 6))].sort((a, b) => a - b),
        }),
        (x) => !(x.rule.tex === "n^2 - 2n" && x.S.join(",") === "-2,0,1,2,4"),
      );
      const values = S.map(rule.f);
      const kept = distinct(values);
      return {
        prompt: `Let $f : \\Z \\to \\Z$ be $f(n) = ${rule.tex}$, and let $S = ${setTex(S)}$. How many members has $f(S)$?`,
        answer: integer(kept.length),
        hints: ["Work out $f$ at each member of $S$, and count the different values."],
        solution: `The values at ${each(S)} are ${each(values)}. So $f(S) = ${setTex(kept)}$, with $${kept.length}$ ${members(kept.length)}.`,
        params: { rule: rule.tex, S: S.join(",") },
      };
    },
  },

  "f10.images.preimage": {
    version: "1",
    make(rng) {
      const { N, m, T } = draw(
        () => {
          const m = rng.int(3, 9);
          const reach = rng.next() < 0.15 ? m + 1 : m - 1;
          return {
            N: rng.int(12, 40),
            m,
            T: [...rng.shuffle(range(0, reach)).slice(0, rng.int(1, 3))].sort((a, b) => a - b),
          };
        },
        (x) => !(x.N === 30 && x.m === 7 && x.T.join(",") === "2,5"),
      );
      const from = (t: number) => range(1, N).filter((n) => n % m === t);
      const parts = T.map((t) => {
        const xs = from(t);
        if (xs.length === 0) return `no number leaves remainder $${t}$`;
        const shown =
          xs.length <= 3 ? each(xs) : `$${xs[0]}$, $${xs[1]}$, and so on up to $${xs.at(-1)}$`;
        return `remainder $${t}$ comes from ${shown}, which is $${xs.length}$ ${xs.length === 1 ? "number" : "numbers"}`;
      });
      const total = T.reduce((s, t) => s + from(t).length, 0);
      const said = parts.join("; ");
      return {
        prompt: `Let $f$ send each $n \\in \\set{1, \\ldots, ${N}}$ to its remainder on division by $${m}$. How many members has $f^{-1}(${setTex(T)})$?`,
        answer: integer(total),
        hints: [`List the numbers up to $${N}$ with each remainder in turn.`],
        solution: `${said.charAt(0).toUpperCase()}${said.slice(1)}. So the preimage has $${total}$ ${members(total)}.`,
        params: { N, m, T: T.join(",") },
      };
    },
  },
};
