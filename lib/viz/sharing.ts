/**
 * Sharing things out in rounds: each round gives one to every group, while
 * there are enough left to go round. The rounds dealt are the quotient and
 * what is left is the remainder, which is always smaller than the number of
 * groups, because otherwise another round could be dealt.
 */

export type Sharing = { things: number; groups: number; rounds: number };

export const start = (things: number, groups: number): Sharing => ({ things, groups, rounds: 0 });

export const left = (s: Sharing) => s.things - s.rounds * s.groups;

export const canDeal = (s: Sharing) => left(s) >= s.groups;

export function deal(s: Sharing): Sharing {
  return canDeal(s) ? { ...s, rounds: s.rounds + 1 } : s;
}

export function dealAll(s: Sharing): Sharing {
  return { ...s, rounds: Math.floor(s.things / s.groups) };
}
