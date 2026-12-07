/**
 * Generators for Foundations 9's sets: members and set-builder notation,
 * subsets, the operations, counting with Venn diagrams, the power set,
 * Cartesian products and the outsider list behind Russell's paradox. Each
 * works its answer out from the sets it chose, by the method the lesson
 * teaches; the independent solvers check every variant by listing the
 * members, the subsets or the pairs from the question as written.
 */
import type { Generator, VariantBody } from "../types";
import type { Rng } from "../random";
import { choose, each, integer, range } from "../foundations-1/shared";
import { draw } from "../foundations-7/sentences";

/** A set as the lessons write it, or the empty set. */
export const setTex = (xs: ReadonlyArray<number | string>) =>
  xs.length === 0 ? "\\varnothing" : `\\set{${xs.join(", ")}}`;

const ascending = (xs: number[]) => [...xs].sort((a, b) => a - b);

/** k different numbers from lo to hi, in a random order. */
const some = (rng: Rng, lo: number, hi: number, k: number) =>
  rng.shuffle(range(lo, hi)).slice(0, k);

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
const lcm = (a: number, b: number) => (a * b) / gcd(a, b);

// ---------------------------------------------------------------------------
// Sets and their members

export const SETS: Record<string, Generator> = {
  "f9.sets.size": {
    version: "1",
    make(rng) {
      const listed = draw(
        () => {
          const pool = some(rng, 1, 12, rng.int(2, 5));
          const repeats = Array.from({ length: rng.int(1, 2) }, () => rng.pick(pool));
          return rng.shuffle([...pool, ...repeats]);
        },
        (xs) => xs.join(",") !== "3,5,3,7,5,3",
      );
      const distinct = ascending([...new Set(listed)]);
      const n = distinct.length;
      return {
        prompt: `How many members has the set $${setTex(listed)}$?`,
        answer: integer(n),
        hints: ["A set only says yes or no for each thing, so a repeat in the list adds nothing."],
        solution: `The list names ${each(distinct)}, some of them more than once. Repeats do not count again, so the set $${setTex(distinct)}$ has $${n}$ members.`,
        params: { listed: listed.join(",") },
      };
    },
  },

  "f9.sets.builder": {
    version: "1",
    make(rng) {
      const { a, top, d } = draw(
        () => ({
          a: rng.next() < 0.5 ? 1 : rng.int(2, 20),
          top: rng.int(20, 99),
          d: rng.int(3, 9),
        }),
        (x) =>
          Math.floor(x.top / x.d) - Math.ceil(x.a / x.d) >= 1 &&
          !(x.a === 1 && x.top === 30 && x.d === 4),
      );
      const first = Math.ceil(a / d);
      const last = Math.floor(top / d);
      const n = last - first + 1;
      const below =
        first > 1 ? ` and $${d} \\times ${first - 1} = ${d * (first - 1)}$ is too small` : "";
      return {
        prompt: `How many members has $\\set{n \\in \\N : ${a} \\le n \\le ${top}, \\ ${d} \\mid n}$?`,
        answer: integer(n),
        hints: [`The members are the multiples of $${d}$ from $${a}$ to $${top}$.`],
        solution: `The members are the multiples of $${d}$ from $${a}$ to $${top}$, which run from $${d} \\times ${first}$ to $${d} \\times ${last}$, since $${d} \\times ${last + 1} = ${d * (last + 1)}$ is too big${below}. So there are $${last} - ${first} + 1 = ${n}$ members.`,
        params: { a, top, d },
      };
    },
  },
};

// ---------------------------------------------------------------------------
// Subsets

export const RELATIONS = {
  aInB: "$A \\subseteq B$ only",
  bInA: "$B \\subseteq A$ only",
  both: "Both, so $A = B$",
  neither: "Neither",
};
const RELATION_OPTIONS = [RELATIONS.aInB, RELATIONS.bInA, RELATIONS.both, RELATIONS.neither];

const relation = (aInB: boolean, bInA: boolean) =>
  aInB && bInA ? RELATIONS.both : aInB ? RELATIONS.aInB : bInA ? RELATIONS.bInA : RELATIONS.neither;

export const SUBSETS: Record<string, Generator> = {
  "f9.subsets.relation": {
    version: "1",
    make(rng) {
      const { A, B } = draw(
        () => {
          const kind = rng.int(0, 3);
          const drawn = some(rng, 1, 9, 6);
          const base = ascending(drawn.slice(0, rng.int(2, 4)));
          const [x, y] = drawn.slice(4);
          const extra = ascending([...base, x]);
          switch (kind) {
            case 0:
              return { A: base, B: rng.next() < 0.5 ? extra : ascending([...extra, y]) };
            case 1:
              return { A: rng.next() < 0.5 ? extra : ascending([...extra, y]), B: base };
            case 2: {
              // The same set, written in another order and perhaps with a repeat.
              const again = rng.shuffle(rng.next() < 0.5 ? [...base, rng.pick(base)] : base);
              return { A: base, B: again };
            }
            default:
              return { A: extra, B: ascending([...base, y]) };
          }
        },
        (s) =>
          s.A.join(",") !== s.B.join(",") &&
          !(s.A.join(",") === "1,3,5" && s.B.join(",") === "1,2,3,4,5"),
      );
      const outA = A.find((m) => !B.includes(m));
      const outB = B.find((m) => !A.includes(m));
      const right = relation(outA === undefined, outB === undefined);
      const first =
        outA === undefined
          ? "Every member of $A$ is in $B$, so $A \\subseteq B$."
          : `$${outA}$ is in $A$ and not in $B$, so $A \\not\\subseteq B$.`;
      const second =
        outB === undefined
          ? "Every member of $B$ is in $A$, so $B \\subseteq A$."
          : `$${outB}$ is in $B$ and not in $A$, so $B \\not\\subseteq A$.`;
      return {
        prompt: `Let $A = ${setTex(A)}$ and $B = ${setTex(B)}$. Which is true?`,
        answer: choose(RELATION_OPTIONS, right),
        hints: ["Is every member of $A$ in $B$? Is every member of $B$ in $A$?"],
        solution: `${first} ${second} So **${right}**.`,
        params: { A: A.join(","), B: B.join(",") },
      };
    },
  },

  "f9.subsets.multiples": {
    version: "1",
    make(rng) {
      const { a, b } = draw(
        () => {
          const kind = rng.int(0, 2);
          const small = rng.int(2, 9);
          const big = small * rng.int(2, 5);
          if (kind === 0) return { a: big, b: small };
          if (kind === 1) return { a: small, b: big };
          return { a: rng.int(2, 15), b: rng.int(2, 15) };
        },
        (x) => x.a !== x.b && !(x.a === 6 && x.b === 3),
      );
      let solution: string;
      let right: string;
      if (a % b === 0) {
        right = RELATIONS.aInB;
        solution = `Every multiple of $${a}$ is $${a}k = ${b}(${a / b}k)$, a multiple of $${b}$, so $A \\subseteq B$. But $${b}$ is a multiple of $${b}$ and not of $${a}$, so $B \\not\\subseteq A$. So **${right}**.`;
      } else if (b % a === 0) {
        right = RELATIONS.bInA;
        solution = `Every multiple of $${b}$ is $${b}k = ${a}(${b / a}k)$, a multiple of $${a}$, so $B \\subseteq A$. But $${a}$ is a multiple of $${a}$ and not of $${b}$, so $A \\not\\subseteq B$. So **${right}**.`;
      } else {
        right = RELATIONS.neither;
        solution = `$${a}$ is in $A$ but is not a multiple of $${b}$, so $A \\not\\subseteq B$. And $${b}$ is in $B$ but is not a multiple of $${a}$, so $B \\not\\subseteq A$. So **${right}**.`;
      }
      return {
        prompt: `Among the whole numbers, let $A$ be the multiples of $${a}$ and $B$ the multiples of $${b}$. Which is true?`,
        answer: choose(RELATION_OPTIONS, right),
        hints: [
          `Is a multiple of $${a}$ always a multiple of $${b}$? Is $${a}$ itself a multiple of $${b}$?`,
        ],
        solution,
        params: { a, b },
      };
    },
  },
};

// ---------------------------------------------------------------------------
// Set operations

type Operation = { tex: string; keep: (inA: boolean, inB: boolean) => boolean; says: string };

const OPERATIONS: Operation[] = [
  {
    tex: "A \\cup B",
    keep: (a, b) => a || b,
    says: "the members of either set, with those in both counted once",
  },
  { tex: "A \\cap B", keep: (a, b) => a && b, says: "the members in both sets" },
  { tex: "A \\setminus B", keep: (a, b) => a && !b, says: "the members of $A$ not in $B$" },
  { tex: "B \\setminus A", keep: (a, b) => b && !a, says: "the members of $B$ not in $A$" },
];

const named = (k: number) => (k === 2 ? "the even numbers" : `the multiples of $${k}$`);

export const SET_OPERATIONS: Record<string, Generator> = {
  "f9.operations.size": {
    version: "1",
    make(rng) {
      const { A, B, op } = draw(
        () => {
          const pool = some(rng, 1, 10, 10);
          const shared = rng.int(1, 3);
          const onlyA = rng.int(1, 5 - shared);
          const onlyB = rng.int(1, 5 - shared);
          return {
            A: ascending(pool.slice(0, shared + onlyA)),
            B: ascending([
              ...pool.slice(0, shared),
              ...pool.slice(shared + onlyA, shared + onlyA + onlyB),
            ]),
            op: rng.pick(OPERATIONS),
          };
        },
        (x) =>
          !(x.A.join(",") === "1,2,3,4,5" && x.B.join(",") === "4,5,6,7" && x.op === OPERATIONS[0]),
      );
      const result = range(1, 10).filter((m) => op.keep(A.includes(m), B.includes(m)));
      const n = result.length;
      const hint =
        op === OPERATIONS[0]
          ? "The union holds everything in $A$ or $B$, and a member of both counts once."
          : op === OPERATIONS[1]
            ? "The intersection holds only what is in both sets."
            : `Start from ${op === OPERATIONS[2] ? "$A$" : "$B$"} and take away whatever is in the other set.`;
      return {
        prompt: `Let $A = ${setTex(A)}$ and $B = ${setTex(B)}$. How many members has $${op.tex}$?`,
        answer: integer(n),
        hints: [hint],
        solution: `$${op.tex}$ is $${setTex(result)}$, ${op.says}. So it has $${n}$ ${n === 1 ? "member" : "members"}.`,
        params: { A: A.join(","), B: B.join(","), op: op.tex },
      };
    },
  },

  "f9.operations.complement": {
    version: "1",
    make(rng) {
      const forms = [
        "A^c \\cap B^c",
        "(A \\cup B)^c",
        "(A \\cap B)^c",
        "A^c \\cup B^c",
        "A \\cap B^c",
        "A^c \\cap B",
      ] as const;
      const { N, a, b, form } = draw(
        () => {
          const [a, b] = some(rng, 2, 7, 2);
          return { N: rng.int(12, 30), a, b, form: rng.pick(forms) };
        },
        (x) => !(x.N === 12 && x.a === 2 && x.b === 3 && x.form === forms[0]),
      );
      const l = lcm(a, b);
      const ca = Math.floor(N / a);
      const cb = Math.floor(N / b);
      const both = Math.floor(N / l);
      const union = ca + cb - both;
      const counts = `$|A| = ${ca}$ and $|B| = ${cb}$, and $A \\cap B$ holds the multiples of $${l}$, which number $${both}$`;
      let n: number;
      let solution: string;
      let hint: string;
      switch (form) {
        case "A^c \\cap B^c":
        case "(A \\cup B)^c":
          n = N - union;
          hint =
            form === "A^c \\cap B^c"
              ? "By De Morgan's law, $A^c \\cap B^c$ is $(A \\cup B)^c$, the numbers in neither set."
              : "Count $A \\cup B$ first, by inclusion and exclusion.";
          solution = `${form === "A^c \\cap B^c" ? "By De Morgan's law, $A^c \\cap B^c = (A \\cup B)^c$. " : ""}${counts}. So $|A \\cup B| = ${ca} + ${cb} - ${both} = ${union}$, and the numbers in neither set number $${N} - ${union} = ${n}$.`;
          break;
        case "(A \\cap B)^c":
        case "A^c \\cup B^c":
          n = N - both;
          hint =
            form === "A^c \\cup B^c"
              ? "By De Morgan's law, $A^c \\cup B^c$ is $(A \\cap B)^c$."
              : "Count $A \\cap B$ first, then take it away from $U$.";
          solution = `${form === "A^c \\cup B^c" ? "By De Morgan's law, $A^c \\cup B^c = (A \\cap B)^c$. " : ""}$A \\cap B$ holds the multiples of $${l}$ up to $${N}$, which number $${both}$. So its complement has $${N} - ${both} = ${n}$ members.`;
          break;
        default: {
          const [inside, outside, size] = form === "A \\cap B^c" ? ["A", "B", ca] : ["B", "A", cb];
          n = size - both;
          hint = `These are the members of $${inside}$ that are not in $${outside}$.`;
          solution = `$${form}$ holds the members of $${inside}$ not in $${outside}$. ${counts}. So $${size} - ${both} = ${n}$ members are left.`;
        }
      }
      return {
        prompt: `In the universe $U = \\set{1, 2, \\ldots, ${N}}$, let $A$ be ${named(a)} and $B$ ${named(b)}. How many members has $${form}$?`,
        answer: integer(n),
        hints: [hint],
        solution,
        params: { N, a, b, form },
      };
    },
  },
};

// ---------------------------------------------------------------------------
// Counting with Venn diagrams

const INCLUSION = "$|A \\cup B| = |A| + |B| - |A \\cap B|$";

/** A group of people, two things they may do, and the verb for doing them. */
type Group = { opening: (T: number) => string; verb: string; x: string; y: string };

const GROUPS: Group[] = [
  { opening: (T) => `In a club of $${T}$`, verb: "play", x: "chess", y: "carrom" },
  { opening: (T) => `In a class of $${T}$`, verb: "study", x: "French", y: "German" },
  { opening: (T) => `Of $${T}$ households`, verb: "keep", x: "a dog", y: "a cat" },
  {
    opening: (T) => `Of $${T}$ people asked`,
    verb: "read",
    x: "the morning paper",
    y: "the evening paper",
  },
  { opening: (T) => `In a hostel of $${T}$ students`, verb: "drink", x: "tea", y: "coffee" },
];

const says = (g: Group, T: number, a: number, b: number, c: number) =>
  `${g.opening(T)}, $${a}$ ${g.verb} ${g.x}, $${b}$ ${g.verb} ${g.y} and $${c}$ ${g.verb} both.`;

export const VENN_COUNTING: Record<string, Generator> = {
  "f9.venn-sets.union": {
    version: "1",
    make(rng) {
      const { a, b, c, asked } = draw(
        () => {
          const a = rng.int(5, 40);
          const b = rng.int(5, 40);
          return { a, b, c: rng.int(1, Math.min(a, b) - 1), asked: rng.int(0, 2) };
        },
        (x) => !(x.a === 12 && x.b === 9 && x.c === 4 && x.asked === 0),
      );
      const u = a + b - c;
      if (asked === 0)
        return {
          prompt: `Finite sets have $|A| = ${a}$, $|B| = ${b}$ and $|A \\cap B| = ${c}$. What is $|A \\cup B|$?`,
          answer: integer(u),
          hints: ["Adding $|A|$ and $|B|$ counts the overlap twice."],
          solution: `By inclusion and exclusion, ${INCLUSION}, which is $${a} + ${b} - ${c} = ${u}$.`,
          params: { a, b, c, asked },
        };
      if (asked === 1)
        return {
          prompt: `Finite sets have $|A| = ${a}$, $|B| = ${b}$ and $|A \\cup B| = ${u}$. What is $|A \\cap B|$?`,
          answer: integer(c),
          hints: [
            "Adding $|A|$ and $|B|$ counts the overlap twice. By how much does that sum overshoot $|A \\cup B|$?",
          ],
          solution: `By inclusion and exclusion, ${INCLUSION}. So $|A \\cap B| = ${a} + ${b} - ${u} = ${c}$.`,
          params: { a, b, c, asked },
        };
      return {
        prompt: `Finite sets have $|A| = ${a}$, $|A \\cap B| = ${c}$ and $|A \\cup B| = ${u}$. What is $|B|$?`,
        answer: integer(b),
        hints: ["Write down the inclusion and exclusion formula and solve it for $|B|$."],
        solution: `By inclusion and exclusion, ${INCLUSION}. So $|B| = ${u} - ${a} + ${c} = ${b}$.`,
        params: { a, b, c, asked },
      };
    },
  },

  "f9.venn-sets.neither": {
    version: "1",
    make(rng) {
      const { T, a, b, c, group, exactly } = draw(
        () => {
          const a = rng.int(5, 40);
          const b = rng.int(5, 40);
          const c = rng.int(1, Math.min(a, b) - 1);
          return {
            T: a + b - c + rng.int(0, 25),
            a,
            b,
            c,
            group: rng.pick(GROUPS),
            exactly: rng.next() < 0.35,
          };
        },
        (x) => !(x.T === 50 && x.a === 28 && x.b === 19 && x.c === 9 && !x.exactly),
      );
      const { verb, x, y } = group;
      const u = a + b - c;
      if (exactly) {
        const n = a + b - 2 * c;
        return {
          prompt: `${says(group, T, a, b, c)} How many ${verb} exactly one of the two?`,
          answer: integer(n),
          hints: ["Take the ones who do both away from each group."],
          solution: `Of the $${a}$ who ${verb} ${x}, $${c}$ ${verb} both, so $${a - c}$ ${verb} only ${x}. Likewise $${b} - ${c} = ${b - c}$ ${verb} only ${y}. So $${a - c} + ${b - c} = ${n}$ ${verb} exactly one.`,
          params: { T, a, b, c, verb, exactly: "yes" },
        };
      }
      const n = T - u;
      return {
        prompt: `${says(group, T, a, b, c)} How many ${verb} neither?`,
        answer: integer(n),
        hints: ["Find how many do at least one first, by inclusion and exclusion."],
        solution: `By inclusion and exclusion, $${a} + ${b} - ${c} = ${u}$ ${verb} at least one. So $${T} - ${u} = ${n}$ ${verb} neither.`,
        params: { T, a, b, c, verb, exactly: "no" },
      };
    },
  },
};

// ---------------------------------------------------------------------------
// The power set

const LETTER_SETS = ["abcdefgh", "pqrstuvw", "klmnopqr", "uvwxyzab"];

/** n members: letters in a row, or whole numbers. */
function members(rng: Rng, n: number): string[] {
  if (rng.next() < 0.5) {
    const run = rng.pick(LETTER_SETS);
    return run.slice(0, n).split("");
  }
  return ascending(some(rng, 1, 9, n)).map(String);
}

export const POWER_SET: Record<string, Generator> = {
  "f9.power-set.count": {
    version: "1",
    make(rng): VariantBody {
      const { xs, kind } = draw(
        () => ({ xs: members(rng, rng.int(2, 7)), kind: rng.int(0, 4) }),
        (x) => !(x.kind === 0 && x.xs.join("") === "pqrst"),
      );
      const n = xs.length;
      const all = 2 ** n;
      const S = setTex(xs);
      const free = `The set has $${n}$ members, and each is in or out of a subset, so there are $2^{${n}} = ${all}$ subsets`;
      switch (kind) {
        case 0:
          return {
            prompt: `How many subsets has $${S}$?`,
            answer: integer(all),
            hints: ["Each of the members is either in a subset or out of it."],
            solution: `${free}, $\\varnothing$ and the whole set included.`,
            params: { set: xs.join(""), kind },
          };
        case 1:
          return {
            prompt: `How many proper subsets has $${S}$?`,
            answer: integer(all - 1),
            hints: ["Count every subset first. Which one of them is not proper?"],
            solution: `${free} in all. Every one but the whole set is proper, so there are $${all} - 1 = ${all - 1}$.`,
            params: { set: xs.join(""), kind },
          };
        case 2:
          return {
            prompt: `How many non-empty subsets has $${S}$?`,
            answer: integer(all - 1),
            hints: ["Count every subset first, then leave out the empty one."],
            solution: `${free} in all. Leaving out $\\varnothing$ leaves $${all} - 1 = ${all - 1}$.`,
            params: { set: xs.join(""), kind },
          };
        case 3: {
          const x = rng.pick(xs);
          return {
            prompt: `How many subsets of $${S}$ contain $${x}$?`,
            answer: integer(all / 2),
            hints: [`$${x}$ must be in. What choice is left for each other member?`],
            solution: `$${x}$ must be in, and each of the other $${n - 1}$ members is in or out. So there are $2^{${n - 1}} = ${all / 2}$ such subsets, half of all $${all}$.`,
            params: { set: xs.join(""), kind, x },
          };
        }
        default:
          return {
            prompt: `How many members has $\\mathcal{P}(${S})$?`,
            answer: integer(all),
            hints: ["The members of the power set are the subsets of the set."],
            solution: `The members of $\\mathcal{P}(${S})$ are its subsets. ${free}, so the power set has $${all}$ members.`,
            params: { set: xs.join(""), kind },
          };
      }
    },
  },

  "f9.power-set.between": {
    version: "1",
    make(rng): VariantBody {
      const drawn = some(rng, 1, 9, 8);
      const size = rng.int(1, 3);
      const A = ascending(drawn.slice(0, size));
      const B = ascending(drawn.slice(0, size + rng.int(1, 5)));
      const kind = rng.int(0, 2);
      const freeMembers = B.filter((m) => !A.includes(m));
      const m = freeMembers.length;
      const n = 2 ** m;
      const choices = m === 1 ? "$1$ free choice" : `$${m}$ free choices`;
      if (kind === 2) {
        // A subset of B that holds one member and leaves out another.
        const [x, y] = rng.shuffle(B).slice(0, 2);
        const rest = B.length - 2;
        const k = 2 ** rest;
        return {
          prompt: `How many subsets of $${setTex(B)}$ contain $${x}$ but not $${y}$?`,
          answer: integer(k),
          hints: [`$${x}$ must be in and $${y}$ must be out. What about the others?`],
          solution: `$${x}$ is in and $${y}$ is out, and each of the other $${rest}$ members may be in or out. So there are $2^{${rest}} = ${k}$ such subsets.`,
          params: { B: B.join(","), x, y, kind },
        };
      }
      const prompt =
        kind === 0
          ? `Let $A = ${setTex(A)}$ and $B = ${setTex(B)}$. How many sets $X$ satisfy $A \\subseteq X \\subseteq B$?`
          : `How many subsets of $${setTex(B)}$ contain every member of $${setTex(A)}$?`;
      return {
        prompt,
        answer: integer(n),
        hints: [
          `Every set counted holds ${each(A)}. Each other member of the bigger set may be in or out.`,
        ],
        solution: `The set must contain ${each(A)}, and each of ${each(freeMembers)} may be in or out. That is ${choices}, so there are $2^{${m}} = ${n}$ sets.`,
        params: { A: A.join(","), B: B.join(","), kind },
      };
    },
  },
};

// ---------------------------------------------------------------------------
// Cartesian products

type Condition = { tex: string; holds: (a: number, b: number) => boolean };

function condition(rng: Rng, m: number, n: number): Condition {
  switch (rng.int(0, 4)) {
    case 0:
      return { tex: "a < b", holds: (a, b) => a < b };
    case 1:
      return { tex: "a > b", holds: (a, b) => a > b };
    case 2:
      return { tex: "a = b", holds: (a, b) => a === b };
    case 3: {
      const s = rng.int(3, m + n - 1);
      return { tex: `a + b = ${s}`, holds: (a, b) => a + b === s };
    }
    default:
      return { tex: "a \\mid b", holds: (a, b) => b % a === 0 };
  }
}

export const PRODUCTS: Record<string, Generator> = {
  "f9.products.size": {
    version: "1",
    make(rng) {
      const { A, B, kind, repeat } = draw(
        () => {
          const A = ascending(some(rng, 1, 9, rng.int(1, 5)));
          const repeat = rng.next() < 0.25;
          const letters = rng
            .pick(LETTER_SETS)
            .slice(0, rng.int(repeat ? 2 : 1, 5))
            .split("");
          return {
            A,
            B: repeat ? [...letters, rng.pick(letters)] : letters,
            kind: rng.int(0, 2),
            repeat,
          };
        },
        (x) => x.A.length * new Set(x.B).size >= 2,
      );
      const m = A.length;
      const n = new Set(B).size;
      const product = ["A \\times B", "B \\times A", "A \\times A"][kind];
      const [p, q] = kind === 2 ? [m, m] : [m, n];
      const total = p * q;
      const sizes =
        kind === 2
          ? `$A$ has $${m}$ members, so $A \\times A$ has $${m} \\times ${m} = ${total}$ pairs.`
          : `$A$ has $${m}$ members and $B$ has $${n}$${repeat ? ", the repeat counting once" : ""}, so $${product}$ has $${kind === 0 ? `${m} \\times ${n}` : `${n} \\times ${m}`} = ${total}$ pairs.`;
      return {
        prompt: `Let $A = ${setTex(A)}$ and $B = ${setTex(B)}$. How many members has $${product}$?`,
        answer: integer(total),
        hints: ["Lay the pairs out in a grid, a row for each member of the first set."],
        solution: sizes,
        params: { A: A.join(","), B: B.join(""), kind },
      };
    },
  },

  "f9.products.condition": {
    version: "1",
    make(rng) {
      const { m, n, cond, counts } = draw(
        () => {
          const m = rng.int(3, 8);
          const n = rng.int(3, 8);
          const cond = condition(rng, m, n);
          const counts = range(1, m).map((a) => range(1, n).filter((b) => cond.holds(a, b)).length);
          return { m, n, cond, counts };
        },
        (x) =>
          x.counts.reduce((s, k) => s + k, 0) >= 2 &&
          !(x.m === 5 && x.n === 6 && x.cond.tex === "a < b"),
      );
      const total = counts.reduce((s, k) => s + k, 0);
      return {
        prompt: `How many pairs $(a, b)$ in $\\set{1, \\ldots, ${m}} \\times \\set{1, \\ldots, ${n}}$ have $${cond.tex}$?`,
        answer: integer(total),
        hints: [`Go row by row. For each $a$, how many $b$ from $1$ to $${n}$ have $${cond.tex}$?`],
        solution: `Row by row, for $a = 1$ up to $a = ${m}$, the number of $b$ with $${cond.tex}$ is ${each(counts)}. So there are $${total}$ pairs.`,
        params: { m, n, cond: cond.tex },
      };
    },
  },
};

// ---------------------------------------------------------------------------
// Russell's paradox: the outsider list

/** Each member's list, at random: L_1 to L_k. */
function lists(rng: Rng, k: number): number[][] {
  return range(1, k).map(() => ascending(some(rng, 1, k, rng.int(0, Math.min(3, k)))));
}

const listing = (ls: number[][]) => {
  const parts = ls.map((l, i) => `$L_${i + 1} = ${setTex(l)}$`);
  return `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}`;
};

export const RUSSELL: Record<string, Generator> = {
  "f9.russell.outsiders": {
    version: "1",
    make(rng) {
      const ls = draw(
        () => lists(rng, rng.int(3, 5)),
        (x) => listing(x) !== listing([[2, 4], [1, 2], [1], [3]]),
      );
      const k = ls.length;
      const facts = ls.map(
        (l, i) => `$${i + 1} ${l.includes(i + 1) ? "\\in" : "\\notin"} L_${i + 1}$`,
      );
      const outs = range(1, k).filter((m) => !ls[m - 1].includes(m));
      const c = outs.length;
      const verdict =
        c === 0
          ? "So no member is an outsider"
          : c === 1
            ? `So the only outsider is $${outs[0]}$`
            : `So the outsiders are ${each(outs)}`;
      return {
        prompt: `Members $1$ to $${k}$ have lists ${listing(ls)}. How many members are outsiders, not on their own list?`,
        answer: integer(c),
        hints: [
          "Check each member against their own list only, $1$ against $L_1$, $2$ against $L_2$ and so on.",
        ],
        solution: `${facts.slice(0, -1).join(", ")} and ${facts.at(-1)}. ${verdict}, which makes $${c}$.`,
        params: { lists: ls.map((l) => l.join(",")).join("|") },
      };
    },
  },

  "f9.russell.on-list": {
    version: "1",
    make(rng) {
      const options = [
        "Yes, since the member is not on their own list",
        "No, since the member is on their own list",
        "Yes, since the member is on their own list",
        "No, since the member is not on their own list",
      ];
      const { ls, m } = draw(
        () => {
          const ls = lists(rng, rng.int(3, 5));
          const m = rng.int(1, ls.length);
          // As often on their own list as not: put the member on it, or take them off.
          const own = ls[m - 1].filter((x) => x !== m);
          ls[m - 1] = ascending(rng.next() < 0.5 ? [...own.slice(0, 2), m] : own);
          return { ls, m };
        },
        (x) => !(listing(x.ls) === listing([[1, 3], [4], [2, 3], []]) && x.m === 3),
      );
      const on = ls[m - 1].includes(m);
      const right = on ? options[1] : options[0];
      return {
        prompt: `Members $1$ to $${ls.length}$ have lists ${listing(ls)}. Is member $${m}$ on the outsider list $D$?`,
        answer: choose(options, right),
        hints: [
          `A member is an outsider exactly when they are not on their own list. Look only at $L_${m}$.`,
        ],
        solution: on
          ? `**${right}.** $${m} \\in L_${m}$, so $${m}$ is not an outsider and $${m} \\notin D$. That is why $D$ and $L_${m}$ disagree about $${m}$.`
          : `**${right}.** $${m} \\notin L_${m}$, so $${m}$ is an outsider and $${m} \\in D$. That is why $D$ and $L_${m}$ disagree about $${m}$.`,
        params: { lists: ls.map((l) => l.join(",")).join("|"), m },
      };
    },
  },
};
