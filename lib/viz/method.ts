/**
 * The rules behind the reflective equilibrium board of Foundations 5: a
 * principle about promises, judgements about four cases, and whether they
 * fit. A principle fits a judgement when it permits breaking the promise in
 * exactly the cases the judgement says breaking it is right.
 */

/** A case of breaking a promise, and the judgement about it. */
export type PromiseCase = {
  text: string;
  /** Breaking the promise prevents serious harm to someone. */
  harm: boolean;
  /** Breaking the promise is better for the one who breaks it. */
  gain: boolean;
  /** The considered judgement: breaking it, here, is right. */
  right: boolean;
};

export type PrincipleKey = "always" | "harm" | "gain";

export type Principle = {
  key: PrincipleKey;
  /** Short, for the toggle that picks it. */
  label: string;
  /** The principle in full. */
  text: string;
  /** Whether the principle permits breaking the promise in this case. */
  permits: (c: PromiseCase) => boolean;
};

export const PRINCIPLES: readonly Principle[] = [
  {
    key: "always",
    label: "Always",
    text: "Always keep a promise.",
    permits: () => false,
  },
  {
    key: "harm",
    label: "Unless harm",
    text: "Keep a promise unless keeping it means failing to prevent serious harm.",
    permits: (c) => c.harm,
  },
  {
    key: "gain",
    label: "Unless better for you",
    text: "Keep a promise unless breaking it is better for you.",
    permits: (c) => c.gain,
  },
];

export const CASES: readonly PromiseCase[] = [
  {
    text: "You break a promise to meet a friend for tea, to take an injured stranger to hospital.",
    harm: true,
    gain: false,
    right: true,
  },
  {
    text: "You break a promise to help a friend move house, because something more fun came up.",
    harm: false,
    gain: true,
    right: false,
  },
  {
    text: "You break a promise to return a neighbour's knife, because he now says, in a rage, that he wants to hurt someone.",
    harm: true,
    gain: false,
    right: true,
  },
  {
    text: "You break a promise to repay a loan on time, because you would rather spend the money.",
    harm: false,
    gain: true,
    right: false,
  },
];

export const principle = (key: PrincipleKey): Principle => {
  const found = PRINCIPLES.find((p) => p.key === key);
  if (!found) throw new Error(`No principle ${key}`);
  return found;
};

/** A principle fits a judgement when it permits breaking the promise exactly when the judgement says it is right. */
export const fits = (p: Principle, c: PromiseCase): boolean => p.permits(c) === c.right;

/** The judgements still held that the principle does not fit, by their place in the list. */
export function clashes(p: Principle, cases: readonly PromiseCase[], kept: readonly boolean[]) {
  return cases.flatMap((c, i) => (kept[i] && !fits(p, c) ? [i] : []));
}

export type Balance = "clash" | "cheap" | "equilibrium";

/**
 * Where principle and judgements stand: a clash while any judgement still
 * held is not fitted; cheap when nothing clashes only because judgements
 * were given up; equilibrium when the principle fits every judgement and
 * none was given up.
 */
export function balance(
  p: Principle,
  cases: readonly PromiseCase[],
  kept: readonly boolean[],
): Balance {
  if (clashes(p, cases, kept).length > 0) return "clash";
  return kept.every(Boolean) ? "equilibrium" : "cheap";
}
