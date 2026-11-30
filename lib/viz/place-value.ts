/**
 * Bundling and unbundling, the idea behind place value. A collection is kept
 * as counts per place: counts[0] loose ones, counts[1] bundles of `base`,
 * counts[2] bundles of base × base, and so on. Bundling never changes how
 * many things there are; it only changes how they are grouped.
 */

export type Places = { base: number; counts: number[] };

/** Enough places for any number up to `max` in this base. */
export function placesFor(base: number, max: number): number {
  let n = 1;
  while (base ** n <= max) n++;
  return n;
}

export function loose(base: number, n: number, max: number): Places {
  const counts = Array.from({ length: placesFor(base, max) }, () => 0);
  counts[0] = n;
  return { base, counts };
}

/** How many things the places hold altogether. */
export function total(p: Places): number {
  return p.counts.reduce((t, c, i) => t + c * p.base ** i, 0);
}

/** Bundles `base` of the lowest place that has enough into one of the next place, if any can be. */
export function bundleOnce(p: Places): Places | null {
  const i = p.counts.findIndex((c, k) => c >= p.base && k < p.counts.length - 1);
  if (i === -1) return null;
  const counts = [...p.counts];
  counts[i] -= p.base;
  counts[i + 1] += 1;
  return { ...p, counts };
}

export function bundleAll(p: Places): Places {
  let next = bundleOnce(p);
  let cur = p;
  while (next) {
    cur = next;
    next = bundleOnce(cur);
  }
  return cur;
}

/** Opens one bundle of the highest place that has one into `base` of the place below. */
export function unbundleOnce(p: Places): Places | null {
  for (let i = p.counts.length - 1; i > 0; i--) {
    if (p.counts[i] > 0) {
      const counts = [...p.counts];
      counts[i] -= 1;
      counts[i - 1] += p.base;
      return { ...p, counts };
    }
  }
  return null;
}

/** Fully bundled: no place holds `base` or more. Then the counts are the digits. */
export function isNumeral(p: Places): boolean {
  return p.counts.every((c) => c < p.base);
}

/** The digits, most significant first, without leading zeros. Only for a fully bundled collection. */
export function digits(p: Places): string {
  const ds = [...p.counts].reverse();
  const first = ds.findIndex((d) => d !== 0);
  return first === -1 ? "0" : ds.slice(first).join("");
}

const PLACE_NAMES: Record<number, string[]> = {
  10: ["ones", "tens", "hundreds", "thousands"],
  5: ["ones", "fives", "twenty-fives", "one hundred and twenty-fives"],
  2: [
    "ones",
    "twos",
    "fours",
    "eights",
    "sixteens",
    "thirty-twos",
    "sixty-fours",
    "one hundred and twenty-eights",
  ],
};

export function placeName(base: number, i: number): string {
  return PLACE_NAMES[base]?.[i] ?? `${base}^${i}`;
}
