/**
 * Draft definitions of "even", and cases to test them on. A draft is too
 * broad when it lets in a case that is not even, and too narrow when it
 * leaves out a case that is. A good definition is neither, on every case.
 */

export type Case = {
  id: string;
  /** How the case is shown. */
  label: string;
  /** The number itself. */
  n: number;
  /** The numeral as written, which is what a rule about digits looks at. */
  numeral: string;
};

export type Draft = { id: string; text: string; says: (c: Case) => boolean };

export const CASES: Case[] = [
  { id: "0", label: "0", n: 0, numeral: "0" },
  { id: "2", label: "2", n: 2, numeral: "2" },
  { id: "7", label: "7", n: 7, numeral: "7" },
  { id: "10", label: "10", n: 10, numeral: "10" },
  { id: "15", label: "15", n: 15, numeral: "15" },
  { id: "7-base-5", label: "seven, written 12 in base five", n: 7, numeral: "12" },
];

export const isEven = (c: Case) => c.n % 2 === 0;

export const DRAFTS: Draft[] = [
  {
    id: "last-digit",
    text: "A number is even when its last digit is 0, 2, 4, 6 or 8.",
    says: (c) => "02468".includes(c.numeral.at(-1)!),
  },
  {
    id: "halves",
    text: "A number is even when it can be split into two equal halves.",
    // Halves need not be whole numbers: 7 is 3½ and 3½.
    says: () => true,
  },
  {
    id: "two-k",
    text: "A number n is even when n = 2 × k for some whole number k.",
    says: (c) => c.n % 2 === 0,
  },
  {
    id: "fours",
    text: "A number is even when it is a multiple of 4.",
    says: (c) => c.n % 4 === 0,
  },
  {
    id: "list",
    text: "A number is even when it is 2, 4, 6 or 8.",
    says: (c) => [2, 4, 6, 8].includes(c.n),
  },
];

export type Judgement = { tooBroad: Case[]; tooNarrow: Case[] };

export function judge(draft: Draft, cases: Case[]): Judgement {
  return {
    tooBroad: cases.filter((c) => draft.says(c) && !isEven(c)),
    tooNarrow: cases.filter((c) => !draft.says(c) && isEven(c)),
  };
}
