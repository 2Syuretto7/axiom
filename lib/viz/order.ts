/**
 * The rules behind Foundations 6's mathematics figures: doing the same to
 * both sides of an inequality, the numbers that round to the same value,
 * scientific notation and orders of magnitude, and trapping a square root
 * between decimals. Rounding and square roots work in whole numbers of
 * hundredths or of 10^-k, so no floating-point slip can move a boundary.
 */

// ---------------------------------------------------------------------------
// Inequalities

export type Relation = "<" | "=" | ">";

export const relation = (a: number, b: number): Relation => (a < b ? "<" : a > b ? ">" : "=");

export type BothSides = "add" | "multiply";

/** What doing the same to both sides did to the order: kept it, reversed it, or lost it. */
export type OrderVerdict = "kept" | "reversed" | "lost";

/** Both sides of a < b after adding k, or multiplying by k, and what became of the order. */
export function both(a: number, b: number, how: BothSides, k: number) {
  const x = how === "add" ? a + k : a * k;
  const y = how === "add" ? b + k : b * k;
  const before = relation(a, b);
  const after = relation(x, y);
  const verdict: OrderVerdict = after === "=" ? "lost" : after === before ? "kept" : "reversed";
  return { x, y, after, verdict };
}

/** A number as the lessons print it, with a true minus sign. */
export const signed = (n: number) => (n < 0 ? `−${-n}` : String(n));

// ---------------------------------------------------------------------------
// Rounding, in whole numbers of hundredths: 2647 is 26.47.

/** Rounding units, in hundredths: to the nearest ten, whole number and tenth. */
export const ROUNDING_UNITS = { ten: 1000, whole: 100, tenth: 10 } as const;
export type RoundingTo = keyof typeof ROUNDING_UNITS;

/** The nearest multiple of the unit, a number exactly halfway going up. For numbers not negative. */
export function roundTo(h: number, unit: number): number {
  return Math.floor((h + unit / 2) / unit) * unit;
}

/** Every number that rounds to r: from the lower bound, included, to the upper, not included. */
export function bounds(r: number, unit: number): [number, number] {
  return [r - unit / 2, r + unit / 2];
}

export type RoundingVerdict = "down" | "up" | "halfway" | "exact";

/** Which way rounding moved the number, or that it sat exactly halfway and went up. */
export function roundingVerdict(h: number, unit: number): RoundingVerdict {
  const r = roundTo(h, unit);
  if (r === h) return "exact";
  if (h % unit === unit / 2) return "halfway";
  return r > h ? "up" : "down";
}

/** Hundredths written with a fixed number of decimal places: 2650 to one place is "26.5". */
export function fixed(h: number, places: 0 | 1 | 2): string {
  const whole = Math.floor(h / 100);
  const rest = String(h % 100).padStart(2, "0");
  return places === 0 ? String(whole) : `${whole}.${rest.slice(0, places)}`;
}

/** Hundredths written with no zeros left at the end: 2645 is "26.45", 2500 is "25". */
export function trim(h: number): string {
  return h % 100 === 0 ? fixed(h, 0) : h % 10 === 0 ? fixed(h, 1) : fixed(h, 2);
}

// ---------------------------------------------------------------------------
// Scientific notation

/** A positive number as a × 10^n with 1 ≤ a < 10. */
export type Sci = { a: number; n: number };

/** The same number in scientific notation, whatever a was (a must be positive). */
export function normalise(a: number, n: number): Sci {
  if (!(a > 0) || !Number.isFinite(a)) throw new RangeError(`Not a positive number: ${a}`);
  let m = a;
  let e = n;
  while (m >= 10) {
    m /= 10;
    e += 1;
  }
  while (m < 1) {
    m *= 10;
    e -= 1;
  }
  return { a: m, n: e };
}

export const times = (x: Sci, y: Sci) => normalise(x.a * y.a, x.n + y.n);
export const over = (x: Sci, y: Sci) => normalise(x.a / y.a, x.n - y.n);

/** The number in front, to a given number of significant figures, with no zeros at the end. */
export function front(x: Sci, figures = 2): string {
  return String(Number(x.a.toPrecision(figures)));
}

/** The digits of the number in front as written, such as "3.844", moved n places: an ordinary number. */
export function ordinary(written: string, n: number): string {
  const digits = written.replace(".", "");
  const point = written.includes(".") ? written.indexOf(".") : written.length;
  const at = point + n;
  let whole: string;
  let part: string;
  if (at <= 0) {
    whole = "0";
    part = "0".repeat(-at) + digits;
  } else if (at >= digits.length) {
    whole = digits + "0".repeat(at - digits.length);
    part = "";
  } else {
    whole = digits.slice(0, at);
    part = digits.slice(at);
  }
  whole = whole.replace(/^0+(?=\d)/, "");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return part ? `${grouped}.${part}` : grouped;
}

// ---------------------------------------------------------------------------
// Square roots, trapped in whole numbers of 10^-k

const isqrt = (t: bigint): bigint => {
  if (t < BigInt(2)) return t;
  let x = BigInt(Math.floor(Math.sqrt(Number(t))));
  while (x * x > t) x -= BigInt(1);
  while ((x + BigInt(1)) * (x + BigInt(1)) <= t) x += BigInt(1);
  return x;
};

/** A whole number of 10^-k written as a decimal with k places: 141 and 2 give "1.41". */
export function decimal(m: bigint, k: number): string {
  if (k === 0) return m.toString();
  const s = m.toString().padStart(k + 1, "0");
  return `${s.slice(0, s.length - k)}.${s.slice(s.length - k)}`;
}

export type Trap = {
  /** Digits after the point. */
  k: number;
  /** The largest number with k places whose square is at most n, and the next one up. */
  lo: string;
  hi: string;
  loSquared: string;
  hiSquared: string;
  /** lo squared is n itself, so the square root is lo exactly. */
  exact: boolean;
};

/** √n trapped between numbers with k places after the point, by comparing squares. */
export function trap(n: number, k: number): Trap {
  const scale = BigInt(10) ** BigInt(k);
  const target = BigInt(n) * scale * scale;
  const lo = isqrt(target);
  const hi = lo + BigInt(1);
  return {
    k,
    lo: decimal(lo, k),
    hi: decimal(hi, k),
    loSquared: trimZeros(decimal(lo * lo, 2 * k)),
    hiSquared: trimZeros(decimal(hi * hi, 2 * k)),
    exact: lo * lo === target,
  };
}

/** The steps of the squeeze up to k places, stopping early if one is exact. */
export function squeeze(n: number, k: number): Trap[] {
  const out: Trap[] = [];
  for (let i = 0; i <= k; i++) {
    const t = trap(n, i);
    out.push(t);
    if (t.exact) break;
  }
  return out;
}

const trimZeros = (s: string) => (s.includes(".") ? s.replace(/\.?0+$/, "") : s);
