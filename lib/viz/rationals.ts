/**
 * The rules behind the later Foundations 5 visualisations: rationals found
 * between rationals, digits moving through the places when a number is
 * multiplied or divided by 10, long division and its remainders, percentage
 * changes in a row, and tables tested for proportion. Each tool shows a rule
 * at work, so these must obey it for every input, not just the ones on screen.
 */
import { gcd, lowest, mixed, multiply, show, type Frac } from "./fractions";

/** f + g, in lowest terms; both may be negative on top. */
export const plus = (f: Frac, g: Frac): Frac => lowest({ n: f.n * g.d + g.n * f.d, d: f.d * g.d });

/** f − g, in lowest terms. */
export const minus = (f: Frac, g: Frac): Frac => lowest({ n: f.n * g.d - g.n * f.d, d: f.d * g.d });

/** Halfway between f and g: their sum, halved. */
export const average = (f: Frac, g: Frac): Frac => multiply(plus(f, g), { n: 1, d: 2 });

/** Adding tops and adding bottoms, in lowest terms: always strictly between two different fractions. */
export const mediantOf = (f: Frac, g: Frac): Frac => lowest({ n: f.n + g.n, d: f.d + g.d });

export type Between = "average" | "mediant";

/**
 * Starting from the two ends, finds a number between the left end and the
 * nearest number found so far, again and again. Each one is strictly
 * between, so the list never runs out of room.
 */
export function between(left: Frac, right: Frac, steps: number, how: Between): Frac[] {
  const found: Frac[] = [];
  let near = right;
  for (let i = 0; i < steps; i++) {
    near = how === "average" ? average(left, near) : mediantOf(left, near);
    found.push(near);
  }
  return found;
}

// ---------------------------------------------------------------------------
// Place value

/** The places a chart shows, from hundreds down to thousandths, as powers of ten. */
export const PLACES = [2, 1, 0, -1, -2, -3] as const;

export const PLACE_NAMES: Record<number, string> = {
  2: "Hundreds",
  1: "Tens",
  0: "Ones",
  [-1]: "Tenths",
  [-2]: "Hundredths",
  [-3]: "Thousandths",
};

/** A number as whole-number digits m, not ending in 0, times 10^p: 3.47 is m = 347, p = −2. */
export type Scaled = { m: number; p: number };

/** The digit in each place, by its power of ten. */
export function placeDigits({ m, p }: Scaled): Map<number, number> {
  const out = new Map<number, number>();
  String(m)
    .split("")
    .reverse()
    .forEach((digit, i) => out.set(p + i, Number(digit)));
  return out;
}

/** The lowest and highest places a number's digits fill. */
export const span = ({ m, p }: Scaled) => ({ low: p, high: p + String(m).length - 1 });

/** Whether every digit still fits on the chart after multiplying by 10^k (k may be negative). */
export function fitsAfter(s: Scaled, k: number): boolean {
  const { low, high } = span(s);
  return low + k >= PLACES.at(-1)! && high + k <= PLACES[0];
}

/** Multiplying by 10^k moves every digit k places: the digits stay, and their places change. */
export const shift = ({ m, p }: Scaled, k: number): Scaled => ({ m, p: p + k });

/** The number written out, with 0s before the point where the chart is empty: "0.052", "34.7", "120". */
export function written({ m, p }: Scaled): string {
  if (p >= 0) return String(m) + "0".repeat(p);
  const digits = String(m).padStart(-p + 1, "0");
  return `${digits.slice(0, digits.length + p)}.${digits.slice(digits.length + p)}`;
}

// ---------------------------------------------------------------------------
// Long division

export type DivisionStep = {
  /** The remainder brought down, times ten. */
  carried: number;
  digit: number;
  remainder: number;
};

export type Division = {
  whole: number;
  steps: DivisionStep[];
  /** The step whose remainder first comes back, counted from 0, or null when the decimal stops. */
  repeatsFrom: number | null;
  /** How many digits repeat, or null when the decimal stops. */
  period: number | null;
};

/**
 * Long division of n by d, one place at a time after the point, until a
 * remainder is 0 or a remainder comes back. It stops within d steps, as the
 * lesson proves: there are only d possible remainders.
 */
export function longDivision(n: number, d: number): Division {
  const whole = Math.floor(n / d);
  let r = n % d;
  const seen = new Map<number, number>();
  const steps: DivisionStep[] = [];
  while (r !== 0 && !seen.has(r)) {
    seen.set(r, steps.length);
    const carried = r * 10;
    const digit = Math.floor(carried / d);
    r = carried % d;
    steps.push({ carried, digit, remainder: r });
  }
  if (r === 0) return { whole, steps, repeatsFrom: null, period: null };
  const from = seen.get(r)!;
  return { whole, steps, repeatsFrom: from, period: steps.length - from };
}

/** Whether n/d in lowest terms has a terminating decimal: no prime factors but 2 and 5 below. */
export function terminates(n: number, d: number): boolean {
  let q = d / gcd(n, d);
  while (q % 2 === 0) q /= 2;
  while (q % 5 === 0) q /= 5;
  return q === 1;
}

// ---------------------------------------------------------------------------
// Percentages

/** A number written as a decimal when its decimal stops, and as a fraction when it does not. */
export function decimalOrFraction(f: Frac): string {
  const g = lowest(f);
  if (!terminates(g.n, g.d)) return show(g);
  const { whole, steps } = longDivision(Math.abs(g.n), g.d);
  const sign = g.n < 0 ? "-" : "";
  return steps.length === 0
    ? `${sign}${whole}`
    : `${sign}${whole}.${steps.map((s) => s.digit).join("")}`;
}

/** A percentage, with any fraction of a per cent as a mixed number: 100/11 is "9 1/11%". */
export function percentText(f: Frac): string {
  const g = lowest(f);
  const { whole, part } = mixed(g);
  return `${part.n === 0 ? whole : whole === 0 ? show(part) : `${whole} ${show(part)}`}%`;
}

/** The multiplier for a change of p per cent: 1 + p/100 up, 1 − p/100 down. */
export const multiplier = (p: Frac, up: boolean): Frac =>
  lowest({ n: up ? p.d * 100 + p.n : p.d * 100 - p.n, d: p.d * 100 });

/** The percentage change the other way that undoes a change of p per cent. */
export function undoing(p: Frac, up: boolean): Frac {
  // Undoing multiplies by 1/m, so the change back is 1 − 1/m when up, and 1/m − 1 when down.
  const m = multiplier(p, up);
  const back = lowest({ n: m.d, d: m.n });
  return multiply(up ? minus({ n: 1, d: 1 }, back) : minus(back, { n: 1, d: 1 }), { n: 100, d: 1 });
}

/** The amounts after each of two changes, and the overall multiplier. */
export function chain(start: Frac, first: Frac, second: Frac) {
  const middle = multiply(start, first);
  const end = multiply(middle, second);
  return { middle, end, overall: multiply(first, second) };
}

// ---------------------------------------------------------------------------
// Proportion

export type Kind = "direct" | "inverse" | "neither";

export type Row = { x: number; y: Frac; perX: Frac; timesX: Frac };

/** The table of a rule at the given values of x, with y ÷ x and x × y for each row. */
export function table(rule: (x: number) => Frac, xs: readonly number[]): Row[] {
  return xs.map((x) => {
    const y = lowest(rule(x));
    return {
      x,
      y,
      perX: lowest({ n: y.n, d: y.d * x }),
      timesX: lowest({ n: y.n * x, d: y.d }),
    };
  });
}

const allSame = (fs: Frac[]) => fs.every((f) => f.n * fs[0].d === fs[0].n * f.d);

/** Direct when y ÷ x never changes, inverse when x × y never changes, and otherwise neither. */
export function kindOf(rows: Row[]): Kind {
  if (allSame(rows.map((r) => r.perX))) return "direct";
  if (allSame(rows.map((r) => r.timesX))) return "inverse";
  return "neither";
}
