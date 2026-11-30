/**
 * The rules behind the matching explorer: pairs stay one to one whatever the
 * learner does, and the verdict agrees with the sizes of the rows without
 * the explorer ever counting them aloud.
 */
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  MAX_ROW,
  MIN_ROW,
  describeVerdict,
  emptyMatching,
  memberLabel,
  pairRest,
  pairSides,
  pairUp,
  partnerOf,
  resize,
  tally,
  verdict,
  type Matching,
  type Side,
} from "@/lib/viz/matching";

const CUP = { one: "cup", many: "cups" };
const SAUCER = { one: "saucer", many: "saucers" };

type Action =
  | { kind: "pair"; from: Side; a: number; b: number }
  | { kind: "resize"; side: Side; count: number }
  | { kind: "rest" };

const action: fc.Arbitrary<Action> = fc.oneof(
  fc.record({
    kind: fc.constant("pair" as const),
    from: fc.constantFrom<Side>("top", "bottom"),
    a: fc.nat(MAX_ROW),
    b: fc.nat(MAX_ROW),
  }),
  fc.record({
    kind: fc.constant("resize" as const),
    side: fc.constantFrom<Side>("top", "bottom"),
    count: fc.integer({ min: 0, max: MAX_ROW + 1 }),
  }),
  fc.record({ kind: fc.constant("rest" as const) }),
);

function apply(m: Matching, a: Action): Matching {
  if (a.kind === "pair") return pairSides(m, { side: a.from, index: a.a }, a.b);
  if (a.kind === "resize") return resize(m, a.side, a.count);
  return pairRest(m);
}

const played = fc
  .tuple(
    fc.integer({ min: MIN_ROW, max: MAX_ROW }),
    fc.integer({ min: MIN_ROW, max: MAX_ROW }),
    fc.array(action, { maxLength: 30 }),
  )
  .map(([top, bottom, actions]) => actions.reduce(apply, emptyMatching(top, bottom)));

function isMatching(m: Matching) {
  expect(m.partner).toHaveLength(m.top);
  expect(m.top).toBeGreaterThanOrEqual(MIN_ROW);
  expect(m.top).toBeLessThanOrEqual(MAX_ROW);
  expect(m.bottom).toBeGreaterThanOrEqual(MIN_ROW);
  expect(m.bottom).toBeLessThanOrEqual(MAX_ROW);
  const used = m.partner.filter((p): p is number => p !== null);
  // No saucer holds two cups, and every partner is a real saucer.
  expect(new Set(used).size).toBe(used.length);
  for (const b of used) expect(b).toBeGreaterThanOrEqual(0);
  for (const b of used) expect(b).toBeLessThan(m.bottom);
}

describe("matching explorer rules", () => {
  it("keeps every pair one to one, whatever the learner does", () => {
    fc.assert(fc.property(played, isMatching));
  });

  it("knows each member's partner from either side", () => {
    fc.assert(
      fc.property(played, (m) => {
        for (let t = 0; t < m.top; t++) {
          const b = partnerOf(m, "top", t);
          if (b !== null) expect(partnerOf(m, "bottom", b)).toBe(t);
        }
      }),
    );
  });

  it("pairs the same two members whichever one was picked first", () => {
    fc.assert(
      fc.property(played, fc.nat(MAX_ROW - 1), fc.nat(MAX_ROW - 1), (m, t, b) => {
        expect(pairSides(m, { side: "top", index: t }, b)).toEqual(
          pairSides(m, { side: "bottom", index: b }, t),
        );
      }),
    );
  });

  it("separates a pair when it is made a second time", () => {
    const m = pairUp(emptyMatching(3, 3), 1, 2);
    expect(partnerOf(m, "top", 1)).toBe(2);
    expect(pairUp(m, 1, 2)).toEqual(emptyMatching(3, 3));
  });

  it("moves a cup to a new saucer, freeing the old one, and bumps any cup already there", () => {
    let m = pairUp(emptyMatching(3, 3), 0, 0);
    m = pairUp(m, 1, 1);
    m = pairUp(m, 0, 1);
    expect(m.partner).toEqual([1, null, null]);
  });

  it("drops a pair when either member is taken away", () => {
    let m = pairRest(emptyMatching(3, 3));
    m = resize(m, "bottom", 2);
    expect(m.partner).toEqual([0, 1, null]);
    m = resize(m, "top", 1);
    expect(m.partner).toEqual([0]);
  });

  it("gives the same verdict as comparing the sizes, once no more pairs can be made", () => {
    fc.assert(
      fc.property(played, (m) => {
        const done = pairRest(m);
        const expected =
          done.top === done.bottom ? "same" : done.top > done.bottom ? "more-top" : "more-bottom";
        expect(verdict(done)).toBe(expected);
        expect(tally(done).pairs).toBe(Math.min(done.top, done.bottom));
      }),
    );
  });

  it("stays unfinished while a cup and a saucer are both free", () => {
    fc.assert(
      fc.property(played, (m) => {
        const { freeTop, freeBottom } = tally(m);
        expect(verdict(m) === "unfinished").toBe(freeTop > 0 && freeBottom > 0);
      }),
    );
  });

  it("states the verdict in words without a single number", () => {
    fc.assert(
      fc.property(played, (m) => {
        const sentence = describeVerdict(pairRest(m), CUP, SAUCER);
        expect(sentence).not.toMatch(/\d/);
        expect(sentence).toMatch(
          /as many cups as saucers|more cups than saucers|more saucers than cups/,
        );
      }),
    );
    expect(describeVerdict(pairRest(emptyMatching(4, 5)), CUP, SAUCER)).toBe(
      "Every cup has a partner, and a saucer is left over. There are more saucers than cups.",
    );
    expect(describeVerdict(pairRest(emptyMatching(5, 3)), CUP, SAUCER)).toBe(
      "Every saucer has a partner, and some cups are left over. There are more cups than saucers.",
    );
  });

  it("names each member and its partner for screen readers", () => {
    const m = pairUp(emptyMatching(2, 3), 1, 2);
    expect(memberLabel(m, "top", 0, CUP, SAUCER)).toBe("Cup 1, no partner");
    expect(memberLabel(m, "top", 1, CUP, SAUCER)).toBe("Cup 2, paired with saucer 3");
    expect(memberLabel(m, "bottom", 2, CUP, SAUCER)).toBe("Saucer 3, paired with cup 2");
  });
});
