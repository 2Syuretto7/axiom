/**
 * The rules behind the Foundations 5 fraction visualisations: bars cut into
 * equal parts, the same amount cut more finely, two fractions over their
 * least common denominator, sums over one denominator, and a fraction of a
 * fraction as a grid. Each tool shows a rule of arithmetic at work, so these
 * must obey it for every input, not just the ones on screen.
 */

/** A fraction n/d with a whole-number numerator and a denominator of at least 1. */
export type Frac = { n: number; d: number };

export const gcd = (a: number, b: number): number => {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
};

export const lcm = (a: number, b: number) => (a / gcd(a, b)) * b;

/** The same fraction in lowest terms. 0 is 0/1. */
export function lowest({ n, d }: Frac): Frac {
  if (n === 0) return { n: 0, d: 1 };
  const g = gcd(n, d);
  return { n: n / g, d: d / g };
}

export const inLowestTerms = (f: Frac) => gcd(f.n, f.d) === 1;

/** "3/4", or "2" for a whole number, for the sentences under a tool. */
export function show(f: Frac): string {
  return f.d === 1 ? String(f.n) : `${f.n}/${f.d}`;
}

/** The same fraction with every part cut into k pieces: k times as many parts, and k times as many taken. */
export const cut = (f: Frac, k: number): Frac => ({ n: f.n * k, d: f.d * k });

/** Whether two fractions name the same number, by cross-multiplying. */
export const same = (f: Frac, g: Frac) => f.n * g.d === f.d * g.n;

export type Order = "less" | "equal" | "greater";

/** How f compares with g, by cross-multiplying: both denominators are at least 1. */
export function compare(f: Frac, g: Frac): Order {
  const left = f.n * g.d;
  const right = g.n * f.d;
  return left < right ? "less" : left === right ? "equal" : "greater";
}

export const SYMBOL: Record<Order, string> = { less: "<", equal: "=", greater: ">" };

/** Both fractions over their least common denominator, the lowest common multiple of the two denominators. */
export function overCommon(f: Frac, g: Frac): { d: number; f: Frac; g: Frac } {
  const d = lcm(f.d, g.d);
  return { d, f: cut(f, d / f.d), g: cut(g, d / g.d) };
}

/** Adding tops and adding bottoms: between the two fractions, never their sum. */
export const mediant = (f: Frac, g: Frac): Frac => ({ n: f.n + g.n, d: f.d + g.d });

/** The sum, worked over the least common denominator, in lowest terms. */
export function add(f: Frac, g: Frac): Frac {
  const c = overCommon(f, g);
  return lowest({ n: c.f.n + c.g.n, d: c.d });
}

/** The product: tops times tops over bottoms times bottoms, in lowest terms. */
export const multiply = (f: Frac, g: Frac): Frac => lowest({ n: f.n * g.n, d: f.d * g.d });

/** A fraction as whole ones and a proper part: 7/4 is 1 and 3/4. */
export function mixed({ n, d }: Frac): { whole: number; part: Frac } {
  return { whole: Math.floor(n / d), part: { n: n % d, d } };
}

/**
 * The parts of the bars a fraction fills, one bar per whole: each bar is cut
 * into d equal parts, and the first n parts across the bars are shaded. A
 * fraction of 0 still shows one empty bar.
 */
export function bars({ n, d }: Frac): boolean[][] {
  const count = Math.max(1, Math.ceil(n / d));
  return Array.from({ length: count }, (_, b) =>
    Array.from({ length: d }, (_, i) => b * d + i < n),
  );
}

/**
 * A fraction of a fraction as a grid: a/b of c/d is a rows of b taken from c
 * columns of d. Every cell knows whether it is in the c columns and in the a
 * rows; the cells in both are the product, a × c of the b × d.
 */
export function grid(first: Frac, second: Frac) {
  const cells: Array<{ row: number; column: number; shaded: boolean; taken: boolean }> = [];
  for (let row = 0; row < first.d; row++)
    for (let column = 0; column < second.d; column++)
      cells.push({ row, column, shaded: column < second.n, taken: row < first.n });
  const both = cells.filter((c) => c.shaded && c.taken).length;
  return { cells, both, total: first.d * second.d };
}
