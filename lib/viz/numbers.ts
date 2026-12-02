/**
 * The number rules behind the Foundations 3 visualisations: factors, primes,
 * prime factorisation, the highest common factor and lowest common multiple,
 * and Euclid's algorithm. Each tool shows a theorem at work, so these must
 * obey it for every input, not just the ones on screen.
 */

/** Every factor of n, from 1 up, in increasing order (n at least 1). */
export function factors(n: number): number[] {
  const small: number[] = [];
  const large: number[] = [];
  for (let d = 1; d * d <= n; d++) {
    if (n % d === 0) {
      small.push(d);
      if (d * d !== n) large.unshift(n / d);
    }
  }
  return [...small, ...large];
}

/** The factor pairs d × k = n with d at most k, smallest d first. */
export function factorPairs(n: number): Array<[number, number]> {
  const pairs: Array<[number, number]> = [];
  for (let d = 1; d * d <= n; d++) if (n % d === 0) pairs.push([d, n / d]);
  return pairs;
}

export const isPrime = (n: number) => n >= 2 && factors(n).length === 2;

export const isSquare = (n: number) => Number.isInteger(Math.sqrt(n));

/** What the rectangles of n show: one rectangle, a square one, or several. */
export function shape(n: number): "prime" | "square" | "composite" {
  if (isPrime(n)) return "prime";
  return isSquare(n) ? "square" : "composite";
}

/** The smallest factor of n greater than 1 (n at least 2). It is always prime. */
export function smallestFactor(n: number): number {
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return d;
  return n;
}

/** The digits of a three-digit number split as a multiple of 9 plus the digit sum. */
export function digitSplit(hundreds: number, tens: number, units: number) {
  const n = 100 * hundreds + 10 * tens + units;
  const inner = 11 * hundreds + tens;
  return { n, inner, multiple: 9 * inner, digitSum: hundreds + tens + units };
}

/** The first primes, whose multiples the sieve crosses out up to 100. */
export const SIEVE_PRIMES = [2, 3, 5, 7] as const;

export type SieveState = "one" | "prime" | "crossed" | "open";

/**
 * Each number from 1 to `limit` after crossing out the larger multiples of the
 * first `steps` sieve primes. The primes used are marked prime; once every
 * prime up to the square root of the limit is used, so is every number left.
 */
export function sieve(limit: number, steps: number): SieveState[] {
  const used = SIEVE_PRIMES.slice(0, steps);
  const done = steps >= SIEVE_PRIMES.length;
  return Array.from({ length: limit }, (_, i) => {
    const m = i + 1;
    if (m === 1) return "one";
    if (used.some((p) => m !== p && m % p === 0)) return "crossed";
    if ((used as readonly number[]).includes(m) || done) return "prime";
    return "open";
  });
}

/** The multiples of p that p crosses out first: none smaller than p × p. */
export function firstCrossedBy(p: number, limit: number): number[] {
  const before = SIEVE_PRIMES.filter((q) => q < p);
  const out: number[] = [];
  for (let m = 2 * p; m <= limit; m += p) if (!before.some((q) => m % q === 0)) out.push(m);
  return out;
}

export type Split = "smallest" | "middle";

/** Splits a composite number in two: by its smallest prime, or by the pair nearest its square root. */
export function split(n: number, how: Split): [number, number] {
  if (how === "smallest") {
    const p = smallestFactor(n);
    return [p, n / p];
  }
  const pairs = factorPairs(n);
  return pairs[pairs.length - 1];
}

/** The rows of a factor tree: each row splits every composite piece of the row before. */
export function treeRows(n: number, how: Split): number[][] {
  const rows = [[n]];
  for (;;) {
    const last = rows[rows.length - 1];
    if (last.every(isPrime)) return rows;
    rows.push(last.flatMap((m) => (isPrime(m) ? [m] : split(m, how))));
  }
}

/** The prime factorisation as [prime, power] pairs, primes in increasing order. */
export function primePowers(n: number): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  let m = n;
  while (m > 1) {
    const p = smallestFactor(m);
    let e = 0;
    while (m % p === 0) {
      m /= p;
      e += 1;
    }
    out.push([p, e]);
  }
  return out;
}

export function hcf(a: number, b: number): number {
  return b === 0 ? a : hcf(b, a % b);
}

export const lcm = (a: number, b: number) => (a * b) / hcf(a, b);

/** One line of Euclid's algorithm: a = q × b + r. */
export type EuclidStep = { a: number; b: number; q: number; r: number };

export function euclidSteps(a: number, b: number): EuclidStep[] {
  const steps: EuclidStep[] = [];
  let [x, y] = [a, b];
  while (y > 0) {
    const step = { a: x, b: y, q: Math.floor(x / y), r: x % y };
    steps.push(step);
    [x, y] = [y, step.r];
  }
  return steps;
}

export type Box = { x: number; y: number; w: number; h: number };

/**
 * Euclid's algorithm as a picture: from an a by b rectangle, cut the largest
 * squares that fit, then do the same to the strip that is left, until no strip
 * is left. Each round is one division with remainder.
 */
export function cutSquares(a: number, b: number) {
  const rounds: Array<{ side: number; squares: Box[]; rest: Box }> = [];
  let rest: Box = { x: 0, y: 0, w: a, h: b };
  while (rest.w > 0 && rest.h > 0) {
    const side = Math.min(rest.w, rest.h);
    const across = rest.w >= rest.h;
    const count = Math.floor(Math.max(rest.w, rest.h) / side);
    const squares = Array.from({ length: count }, (_, i) =>
      across
        ? { x: rest.x + i * side, y: rest.y, w: side, h: side }
        : { x: rest.x, y: rest.y + i * side, w: side, h: side },
    );
    rest = across
      ? { x: rest.x + count * side, y: rest.y, w: rest.w - count * side, h: rest.h }
      : { x: rest.x, y: rest.y + count * side, w: rest.w, h: rest.h - count * side };
    rounds.push({ side, squares, rest });
  }
  return rounds;
}

/** The times up to `until` at which something every `every` seconds happens, from the first. */
export const times = (every: number, until: number) =>
  Array.from({ length: Math.floor(until / every) }, (_, i) => (i + 1) * every);

/**
 * The slope: 256 futures, each a four-digit number in base 4. A future passes
 * a link when that link's digit is below `keep`, so each link keeps `keep` in 4.
 */
export const FUTURES = 256;

export function survives(future: number, links: number, keep: number): boolean {
  let f = future;
  for (let k = 0; k < 4; k++) {
    const digit = Math.floor(f / 64);
    if (k < links && digit >= keep) return false;
    f = (f % 64) * 4;
  }
  return true;
}

export const survivors = (links: number, keep: number) =>
  Array.from({ length: FUTURES }, (_, f) => f).filter((f) => survives(f, links, keep)).length;

/** Where a future sits in a 16 by 16 grid: each digit picks a quarter of the last square. */
export function place(future: number): { col: number; row: number } {
  let col = 0;
  let row = 0;
  for (let k = 0; k < 4; k++) {
    const digit = Math.floor(future / 4 ** (3 - k)) % 4;
    col += (digit % 2) * 2 ** (3 - k);
    row += Math.floor(digit / 2) * 2 ** (3 - k);
  }
  return { col, row };
}
