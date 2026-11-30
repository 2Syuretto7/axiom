/**
 * The state behind the matching explorer: two rows of things, and the pairs a
 * learner has made between them. Pure, so the rules can be tested on their own.
 *
 * A pair joins one member of the top row to one member of the bottom row, and
 * no member is in two pairs, so the pairs always form a matching between the
 * paired members. The verdict compares the rows the way the lesson does: by
 * which row runs out first, never by counting.
 */

export type Side = "top" | "bottom";

export interface Matching {
  top: number;
  bottom: number;
  /** partner[i] is the bottom member that top member i is paired with, or null. */
  partner: (number | null)[];
}

export type Verdict = "unfinished" | "same" | "more-top" | "more-bottom";

export const MIN_ROW = 1;
export const MAX_ROW = 6;

function clampRow(n: number) {
  return Math.min(MAX_ROW, Math.max(MIN_ROW, Math.round(n)));
}

export function emptyMatching(top: number, bottom: number): Matching {
  const t = clampRow(top);
  return { top: t, bottom: clampRow(bottom), partner: Array.from({ length: t }, () => null) };
}

/** The partner of a member on either side, or null. */
export function partnerOf(m: Matching, side: Side, i: number): number | null {
  if (side === "top") return m.partner[i] ?? null;
  const t = m.partner.indexOf(i);
  return t === -1 ? null : t;
}

/**
 * Pairs top member t with bottom member b, separating each from any earlier
 * partner. Pairing two members that are already together separates them.
 */
export function pairUp(m: Matching, t: number, b: number): Matching {
  if (t < 0 || t >= m.top || b < 0 || b >= m.bottom) return m;
  const together = m.partner[t] === b;
  const partner = m.partner.map((p) => (p === b ? null : p));
  partner[t] = together ? null : b;
  return { ...m, partner };
}

/** Pairs up the same two members whichever side the learner started from. */
export function pairSides(m: Matching, from: { side: Side; index: number }, to: number): Matching {
  return from.side === "top" ? pairUp(m, from.index, to) : pairUp(m, to, from.index);
}

/** Adds or removes members at the end of a row, dropping any pair that loses a member. */
export function resize(m: Matching, side: Side, count: number): Matching {
  const n = clampRow(count);
  if (side === "top") {
    const partner = Array.from({ length: n }, (_, i) => m.partner[i] ?? null);
    return { ...m, top: n, partner };
  }
  return { ...m, bottom: n, partner: m.partner.map((p) => (p !== null && p >= n ? null : p)) };
}

/** Pairs every free top member with a free bottom member, in order, until one row runs out. */
export function pairRest(m: Matching): Matching {
  const taken = new Set(m.partner.filter((p): p is number => p !== null));
  const free = Array.from({ length: m.bottom }, (_, b) => b).filter((b) => !taken.has(b));
  const partner = m.partner.map((p) => (p === null ? (free.shift() ?? null) : p));
  return { ...m, partner };
}

export function tally(m: Matching) {
  const pairs = m.partner.filter((p) => p !== null).length;
  return { pairs, freeTop: m.top - pairs, freeBottom: m.bottom - pairs };
}

/** Unfinished while both rows still have a free member, since another pair could be made. */
export function verdict(m: Matching): Verdict {
  const { freeTop, freeBottom } = tally(m);
  if (freeTop > 0 && freeBottom > 0) return "unfinished";
  if (freeTop === 0 && freeBottom === 0) return "same";
  return freeTop > 0 ? "more-top" : "more-bottom";
}

export interface Nouns {
  one: string;
  many: string;
}

function leftOver(n: number, noun: Nouns) {
  return n === 1 ? `a ${noun.one} is left over` : `some ${noun.many} are left over`;
}

/** The sentence under the explorer, which never states a count. */
export function describeVerdict(m: Matching, top: Nouns, bottom: Nouns): string {
  const { pairs, freeTop, freeBottom } = tally(m);
  switch (verdict(m)) {
    case "same":
      return `Every ${top.one} has a partner and no ${bottom.one} is left over. There are as many ${top.many} as ${bottom.many}.`;
    case "more-bottom":
      return `Every ${top.one} has a partner, and ${leftOver(freeBottom, bottom)}. There are more ${bottom.many} than ${top.many}.`;
    case "more-top":
      return `Every ${bottom.one} has a partner, and ${leftOver(freeTop, top)}. There are more ${top.many} than ${bottom.many}.`;
    default:
      return pairs === 0
        ? `Pair each ${top.one} with a ${bottom.one} until one row runs out.`
        : "Keep pairing until one row runs out.";
  }
}

/** The accessible name of one member, saying where it is and whom it is paired with. */
export function memberLabel(m: Matching, side: Side, i: number, top: Nouns, bottom: Nouns) {
  const [self, other] = side === "top" ? [top, bottom] : [bottom, top];
  const p = partnerOf(m, side, i);
  const name = `${capitalise(self.one)} ${i + 1}`;
  return p === null ? `${name}, no partner` : `${name}, paired with ${other.one} ${p + 1}`;
}

function capitalise(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
