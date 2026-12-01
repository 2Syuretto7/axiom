/**
 * The sample drawer's bag: 100 counters, 30 of them blue. The blue ones are
 * lighter and have risen to the top, so drawing from the top is a biased
 * sample. Draws come from a seeded generator, so the same presses give the
 * same counters.
 */

export const BAG_SIZE = 100;
export const BLUE = 30;
/** Of the top 25 counters, this many are blue. */
export const BLUE_ON_TOP = 20;
export const TOP = 25;

/** A small, fast, seeded generator (mulberry32), giving numbers in [0, 1). */
export function generator(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The bag, top first: true for blue. */
export function bag(): boolean[] {
  const top = Array.from({ length: TOP }, (_, i) => i < BLUE_ON_TOP);
  const rest = Array.from({ length: BAG_SIZE - TOP }, (_, i) => i < BLUE - BLUE_ON_TOP);
  // Spread the blue ones through each layer in a fixed order.
  const shuffle = (xs: boolean[], seed: number) => {
    const r = generator(seed);
    const ys = [...xs];
    for (let i = ys.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [ys[i], ys[j]] = [ys[j], ys[i]];
    }
    return ys;
  };
  return [...shuffle(top, 7), ...shuffle(rest, 11)];
}

/**
 * Draw `count` counters without putting any back, from the whole bag or only
 * from its top layer, skipping counters already drawn.
 */
export function draw(
  contents: boolean[],
  taken: Set<number>,
  count: number,
  from: "anywhere" | "top",
  random: () => number,
): number[] {
  const pool = contents
    .map((_, i) => i)
    .filter((i) => !taken.has(i) && (from === "anywhere" || i < TOP));
  const picked: number[] = [];
  while (picked.length < count && pool.length > 0) {
    picked.push(...pool.splice(Math.floor(random() * pool.length), 1));
  }
  return picked;
}

export function share(contents: boolean[], drawn: number[]): number {
  if (drawn.length === 0) return 0;
  return drawn.filter((i) => contents[i]).length / drawn.length;
}
