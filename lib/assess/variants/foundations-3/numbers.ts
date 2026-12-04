/**
 * Generators for the number theory of Foundations 3: factors and
 * multiples, primes, divisibility by digit sums, prime factorisation, the
 * highest common factor and lowest common multiple, and Euclid's
 * algorithm. Each works its answer out from the numbers chosen, in the
 * steps the lesson teaches.
 */
import { numberWord, type Rng } from "../random";
import type { Generator } from "../types";
import { big, each, integer } from "../foundations-1/shared";

const range = (a: number, b: number) =>
  Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);

const factorsOf = (n: number) => range(1, n).filter((d) => n % d === 0);
const isPrime = (n: number) => n > 1 && factorsOf(n).length === 2;
const primesBelow = (n: number) => range(2, n - 1).filter(isPrime);
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
const lcm = (a: number, b: number) => (a / gcd(a, b)) * b;

/** The steps of Euclid's algorithm, as "a = q × b + r". */
function euclid(a: number, b: number) {
  const steps: string[] = [];
  const remainders: number[] = [];
  let [x, y] = [a, b];
  while (y !== 0) {
    const q = Math.floor(x / y);
    const r = x % y;
    steps.push(`$${x} = ${q} \\times ${y} + ${r}$`);
    remainders.push(r);
    [x, y] = [y, r];
  }
  return { steps, remainders, hcf: x };
}

/** A factorisation over small primes, as $2^3 \times 3 \times 5$. */
type Powers = Record<number, number>;
const SMALL_PRIMES = [2, 3, 5, 7];
const valueOf = (p: Powers) => SMALL_PRIMES.reduce((v, q) => v * q ** (p[q] ?? 0), 1);
const written = (p: Powers) =>
  SMALL_PRIMES.filter((q) => (p[q] ?? 0) > 0)
    .map((q) => (p[q] === 1 ? `${q}` : `${q}^${p[q]}`))
    .join(" \\times ");

/** Two factorisations, each of two or three primes, no larger than a few thousand. */
function twoFactorisations(rng: Rng, shared: boolean): [Powers, Powers] {
  for (;;) {
    const make = (): Powers => {
      const ps = rng.shuffle(SMALL_PRIMES).slice(0, rng.int(2, 3));
      return Object.fromEntries(ps.map((q) => [q, rng.int(1, q === 2 ? 3 : 2)]));
    };
    const a = make();
    const b = make();
    const common = SMALL_PRIMES.filter((q) => a[q] && b[q]);
    if (written(a) === written(b) || valueOf(a) > 2000 || valueOf(b) > 2000) continue;
    if (shared ? common.length > 0 : true) return [a, b];
  }
}

export const FACTORS: Record<string, Generator> = {
  "f3.factors.partner": {
    version: "1",
    make(rng) {
      const a = rng.int(2, 12);
      const k = rng.int(5, 40);
      const n = a * k;
      return {
        prompt: `$${a}$ is a factor of $${n}$. What is its partner, the factor $k$ with $${n} = ${a} \\times k$?`,
        answer: integer(k),
        hints: [`Divide $${n}$ by $${a}$.`],
        solution: `$${n} = ${a} \\times ${k}$, so the partner of $${a}$ is $${k}$.`,
        params: { a, n },
      };
    },
  },

  "f3.factors.count-twelve": {
    version: "1",
    make(rng) {
      const n = rng.int(6, 100);
      const fs = factorsOf(n);
      const pairs = fs.filter((d) => d * d <= n).map((d) => `$${d} \\times ${n / d}$`);
      const square = Number.isInteger(Math.sqrt(n));
      return {
        prompt: `How many factors does $${n}$ have?`,
        answer: integer(fs.length),
        hints: [`List the pairs, starting from $1 \\times ${n}$.`],
        solution: `The pairs are ${pairs.length === 1 ? pairs[0] : `${pairs.slice(0, -1).join(", ")} and ${pairs.at(-1)}`}${square ? `, where $${Math.sqrt(n)}$ is its own partner and counts once` : ""}. So $${n}$ has $${fs.length}$ factors: ${each(fs)}.`,
        params: { n },
      };
    },
  },

  "f3.factors.largest-proper": {
    version: "1",
    make(rng) {
      // A product of two primes, so the answer is not simply half the number.
      const p = rng.pick([3, 5, 7, 11]);
      const q = rng.pick(primesBelow(60).filter((x) => x > p));
      const n = p * q;
      return {
        prompt: `What is the largest factor of $${n}$ that is smaller than $${n}$?`,
        answer: integer(q),
        hints: [`The largest factor below $n$ is the partner of the smallest factor above $1$.`],
        solution: `The smallest factor of $${n}$ above $1$ is $${p}$, and its partner is $${q}$. So $${q}$ is the largest factor below $${n}$.`,
        params: { n },
      };
    },
  },

  "f3.factors.multiples-of-seven": {
    version: "1",
    make(rng) {
      const m = rng.int(3, 13);
      const top = rng.int(4 * m, 12 * m);
      const k = Math.floor(top / m);
      const list = range(1, k).map((i) => i * m);
      return {
        prompt: `How many multiples of $${m}$ are there from $1$ to $${top}$?`,
        answer: integer(k),
        hints: [
          `Count $${m} \\times 1$, $${m} \\times 2$, and so on, while the product is at most $${top}$.`,
        ],
        solution: `${each(list)}. The next, $${(k + 1) * m}$, is past $${top}$. That is $${k}$ multiples.`,
        params: { m, top },
      };
    },
  },
};

export const PRIMES: Record<string, Generator> = {
  "f3.primes.ninety-one": {
    version: "1",
    make(rng) {
      for (;;) {
        const p = rng.pick([7, 11, 13, 17, 19]);
        const q = rng.pick(primesBelow(80).filter((x) => x >= p));
        const n = p * q;
        if (n > 999) continue;
        const ruled = primesBelow(p);
        return {
          prompt: `$${n}$ is not prime. What is its smallest prime factor?`,
          answer: integer(p),
          hints: [`Try the primes in order: ${each(ruled)}, then $${p}$.`],
          solution: `${each(ruled)} leave remainders, and $${n} = ${p} \\times ${q}$, so its smallest prime factor is **$${p}$**.`,
          params: { n },
        };
      }
    },
  },

  "f3.primes.below-thirty": {
    version: "1",
    make(rng) {
      const top = rng.int(12, 100);
      const ps = primesBelow(top);
      return {
        prompt: `How many primes are there below $${top}$?`,
        answer: integer(ps.length),
        hints: ["Start with $2, 3, 5, 7$."],
        solution: `The primes below $${top}$ are ${each(ps)}: $${ps.length}$ in all.`,
        params: { top },
      };
    },
  },

  "f3.primes.test-limit": {
    version: "1",
    make(rng) {
      const n = rng.pick(range(50, 999).filter(isPrime));
      const tried = range(2, n).filter((d) => isPrime(d) && d * d <= n);
      const last = tried.at(-1)!;
      const next = range(last + 1, n).find(isPrime)!;
      return {
        prompt: `To show that $${n}$ is prime, you test it for prime factors. What is the largest prime you need to try?`,
        answer: integer(last),
        hints: ["A composite number has a factor $d$ with $d \\times d$ at most the number."],
        solution: `$${last} \\times ${last} = ${last * last} \\le ${n}$, but $${next} \\times ${next} = ${big(next * next)} > ${n}$. So testing ${each(tried)} is enough, and none of them divides $${n}$.`,
        params: { n },
      };
    },
  },
};

export const DIVISIBILITY: Record<string, Generator> = {
  "f3.divisibility.missing-digit": {
    version: "1",
    make(rng) {
      for (;;) {
        const prefix = rng.int(10, 999);
        const s = String(prefix)
          .split("")
          .reduce((t, d) => t + Number(d), 0);
        const d = (9 - (s % 9)) % 9;
        // A prefix whose digit sum is already a multiple of 9 allows both 0 and 9.
        if (d === 0) continue;
        const digits = String(prefix).split("");
        const total = s + d;
        return {
          prompt: `The number $${prefix}\\square$ is divisible by $9$. What digit goes in the box?`,
          answer: integer(d),
          hints: ["The digit sum must be a multiple of $9$."],
          solution: `$${digits.join(" + ")} = ${s}$, and the digit sum must be a multiple of $9$. Only $${s} + ${d} = ${total}$ works with one digit, so the number is $${big(prefix * 10 + d)} = 9 \\times ${big((prefix * 10 + d) / 9)}$.`,
          params: { prefix },
        };
      }
    },
  },

  "f3.divisibility.remainder-nine": {
    version: "1",
    make(rng) {
      const n = rng.int(1000, 99_999);
      const digits = String(n).split("").map(Number);
      const s = digits.reduce((a, b) => a + b, 0);
      const r = n % 9;
      const q = Math.floor(s / 9);
      const sum = `The digit sum is $${digits.join(" + ")} = ${s}$`;
      const rest =
        s < 9
          ? `, which is less than $9$`
          : r === 0
            ? `, and $${s} = ${q} \\times 9$`
            : `, and $${s} = ${q === 1 ? "9" : `${q} \\times 9`} + ${r}$`;
      return {
        prompt: `What is the remainder when $${big(n)}$ is divided by $9$?`,
        answer: integer(r),
        hints: ["A number is a multiple of $9$ plus its digit sum."],
        solution: `${sum}${rest}. A number is a multiple of $9$ plus its digit sum, so the remainder is **$${r}$**.`,
        params: { n },
      };
    },
  },
};

export const FACTORISATION: Record<string, Generator> = {
  "f3.factorisation.ninety-six": {
    version: "1",
    make(rng) {
      for (;;) {
        const m = rng.pick([3, 5, 7, 9, 11, 13, 15]);
        const a = rng.int(2, 8);
        const n = 2 ** a * m;
        if (n > 2000) continue;
        const halvings = range(0, a).map((i) => big(n / 2 ** i));
        return {
          prompt: `$${big(n)} = 2^a \\times ${m}$. What is $a$?`,
          answer: integer(a),
          hints: [`Halve $${big(n)}$ until you reach $${m}$.`],
          solution: `${each(halvings)} is ${numberWord(a)} halvings, so $${big(n)} = 2^${a} \\times ${m}$ and $a = ${a}$.`,
          params: { n },
        };
      }
    },
  },

  "f3.factorisation.thousand-and-one": {
    version: "1",
    make(rng) {
      for (;;) {
        const p = rng.pick([7, 11, 13, 17]);
        const k = rng.int(p, 140);
        // The partner must have no prime factor smaller than p.
        if (factorsOf(k).some((d) => d > 1 && d < p)) continue;
        const n = p * k;
        const ruled = primesBelow(p);
        return {
          prompt: `What is the smallest prime factor of $${big(n)}$?`,
          answer: integer(p),
          hints: ["Test the primes in order, starting with $2$, $3$ and $5$."],
          solution: `${each(ruled)} do not divide it, and $${big(n)} = ${p} \\times ${k}$. So its smallest prime factor is $${p}$.`,
          params: { n },
        };
      }
    },
  },

  "f3.factorisation.hundred-count": {
    version: "1",
    make(rng) {
      for (;;) {
        const [p, q] = rng
          .shuffle([2, 3, 5, 7])
          .slice(0, 2)
          .sort((x, y) => x - y);
        const a = rng.int(1, 4);
        const b = rng.int(1, 4);
        const n = p ** a * q ** b;
        if (n > 5000) continue;
        const count = (a + 1) * (b + 1);
        const pa = a === 1 ? `${p}` : `${p}^${a}`;
        const qb = b === 1 ? `${q}` : `${q}^${b}`;
        return {
          prompt: `$${big(n)} = ${pa} \\times ${qb}$. How many factors does $${big(n)}$ have?`,
          answer: integer(count),
          hints: ["Add one to each exponent and multiply."],
          solution: `Each factor is $${p}^i \\times ${q}^j$ with $i$ from $0$ to $${a}$ and $j$ from $0$ to $${b}$, so there are $${a + 1} \\times ${b + 1} = ${count}$ factors.`,
          params: { n },
        };
      }
    },
  },
};

export const HCF: Record<string, Generator> = {
  "f3.hcf.eighteen-twenty-four": {
    version: "1",
    make(rng) {
      for (;;) {
        const a = rng.int(8, 60);
        const b = rng.int(8, 60);
        const g = gcd(a, b);
        if (a === b || g === 1 || g === Math.min(a, b)) continue;
        return {
          prompt: `What is $\\mathrm{hcf}(${a}, ${b})$?`,
          answer: integer(g),
          hints: [`List the factors of $${a}$ and pick the largest that divides $${b}$.`],
          solution: `The factors of $${a}$ are ${each(factorsOf(a))}. The largest that divides $${b}$ is $${g}$.`,
          params: { a, b },
        };
      }
    },
  },

  "f3.hcf.from-factorisations": {
    version: "1",
    make(rng) {
      const [a, b] = twoFactorisations(rng, true);
      const common = SMALL_PRIMES.filter((q) => a[q] && b[q]);
      const low: Powers = Object.fromEntries(common.map((q) => [q, Math.min(a[q], b[q])]));
      const g = valueOf(low);
      return {
        prompt: `$a = ${written(a)}$ and $b = ${written(b)}$. What is $\\mathrm{hcf}(a, b)$?`,
        answer: integer(g),
        hints: ["Take each shared prime to the smaller of its two powers."],
        solution: `The shared ${common.length === 1 ? "prime is" : "primes are"} ${each(common)}, each to the smaller power, ${each(common.map((q) => `${q}^${low[q]}`))}. So the highest common factor is ${common.length === 1 && low[common[0]] === 1 ? `$${g}$` : `$${written(low)} = ${g}$`}.`,
        params: { a: written(a), b: written(b) },
      };
    },
  },

  "f3.hcf.neighbours": {
    version: "1",
    make(rng) {
      const n = rng.int(10, 9998);
      return {
        prompt: `What is $\\mathrm{hcf}(${n}, ${n + 1})$?`,
        answer: integer(1),
        hints: ["What do consecutive numbers share?"],
        solution: `Neighbours are coprime. A common factor divides $${n + 1} - ${n} = 1$, so the highest common factor is $1$.`,
        params: { n },
      };
    },
  },
};

export const LCM: Record<string, Generator> = {
  "f3.lcm.four-six": {
    version: "1",
    make(rng) {
      for (;;) {
        const a = rng.int(2, 15);
        const b = rng.int(a + 1, 20);
        if (b % a === 0) continue;
        const l = lcm(a, b);
        const steps = range(1, l / b).map((i) => i * b);
        return {
          prompt: `What is $\\mathrm{lcm}(${a}, ${b})$?`,
          answer: integer(l),
          hints: [`List the multiples of $${b}$ until one is a multiple of $${a}$.`],
          solution: `The multiples of $${b}$ are ${each(steps)}, and $${l}$ is the first that $${a}$ divides.`,
          params: { a, b },
        };
      }
    },
  },

  "f3.lcm.from-factorisations": {
    version: "1",
    make(rng) {
      const [a, b] = twoFactorisations(rng, false);
      const all = SMALL_PRIMES.filter((q) => a[q] || b[q]);
      const high: Powers = Object.fromEntries(all.map((q) => [q, Math.max(a[q] ?? 0, b[q] ?? 0)]));
      const l = valueOf(high);
      const terms = all.map((q) => q ** high[q]);
      return {
        prompt: `$a = ${written(a)}$ and $b = ${written(b)}$. What is $\\mathrm{lcm}(a, b)$?`,
        answer: integer(l),
        hints: ["Take every prime that appears in either, to the larger power."],
        solution: `The primes are ${each(all)}, to the larger powers ${each(all.map((q) => (high[q] === 1 ? `${q}` : `${q}^${high[q]}`)))}. So the lowest common multiple is $${terms.join(" \\times ")} = ${big(l)}$.`,
        params: { a: written(a), b: written(b) },
      };
    },
  },

  "f3.lcm.product-rule": {
    version: "1",
    make(rng) {
      for (;;) {
        const g = rng.int(2, 12);
        const m = rng.int(2, 9);
        const n = rng.int(2, 9);
        if (m === n || gcd(m, n) !== 1) continue;
        const [a, b] = [g * Math.min(m, n), g * Math.max(m, n)];
        const product = a * b;
        const l = product / g;
        return {
          prompt: `$\\mathrm{hcf}(${a}, ${b}) = ${g}$. What is $\\mathrm{lcm}(${a}, ${b})$?`,
          answer: integer(l),
          hints: [
            `The highest common factor times the lowest common multiple is $${a} \\times ${b}$.`,
          ],
          solution: `$${a} \\times ${b} = ${big(product)}$, and $${big(product)} \\div ${g} = ${l}$.`,
          params: { a, b },
        };
      }
    },
  },
};

export const EUCLID: Record<string, Generator> = {
  "f3.euclid.first-step": {
    version: "1",
    make(rng) {
      for (;;) {
        const b = rng.int(12, 99);
        const a = rng.int(b + 1, 4 * b);
        const r = a % b;
        if (r === 0) continue;
        const q = Math.floor(a / b);
        return {
          prompt: `The first step of Euclid's algorithm on $${a}$ and $${b}$ divides $${a}$ by $${b}$. What is the remainder?`,
          answer: integer(r),
          hints: [`How many times does $${b}$ go into $${a}$?`],
          solution: `$${a} = ${q} \\times ${b} + ${r}$, so the remainder is $${r}$, and the next pair is $${b}$ and $${r}$.`,
          params: { a, b },
        };
      }
    },
  },

  "f3.euclid.eighty-four": {
    version: "1",
    make(rng) {
      for (;;) {
        const g = rng.int(2, 15);
        const m = rng.int(2, 12);
        const n = rng.int(m + 1, 20);
        if (gcd(m, n) !== 1) continue;
        const [a, b] = [g * n, g * m];
        const { steps, remainders, hcf } = euclid(a, b);
        if (steps.length < 2 || steps.length > 4) continue;
        const shown = remainders.filter((r) => r > 0);
        return {
          prompt: `Use Euclid's algorithm to find $\\mathrm{hcf}(${a}, ${b})$.`,
          answer: integer(hcf),
          hints: [
            shown.length === 1
              ? `After the first division, the pair is $${b}$ and $${shown[0]}$.`
              : `The remainders are ${each(shown)}, then $0$.`,
          ],
          solution: `${steps.join(", ")}. The last non-zero remainder is $${hcf}$.`,
          params: { a, b },
        };
      }
    },
  },
};
