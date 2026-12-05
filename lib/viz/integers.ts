/**
 * The rules behind the Foundations 4 integer visualisations: hops along a
 * line that runs below zero, order and opposites, sums and differences as
 * moves, the pattern of a times table carried past zero, and distances.
 * Each tool shows a theorem at work, so these must obey it for every
 * input, not just the ones on screen.
 */

/** Zero without a sign: JavaScript keeps -0 apart from 0, and the integers have only one zero. */
const plain = (n: number) => (n === 0 ? 0 : n);

/** A number as it is printed in prose and on the line: a true minus sign, not a hyphen. */
export const signed = (n: number) => (n < 0 ? `−${-n}` : `${n}`);

/** A number as a factor or a term after an operator: a negative one in brackets. */
export const bracketed = (n: number) => (n < 0 ? `(${signed(n)})` : signed(n));

export type Step = { from: number; to: number };

/** Unit hops from `start`, |count| of them, rightwards if count is positive and leftwards if negative. */
export function hops(start: number, count: number): Step[] {
  const dir = Math.sign(count);
  return Array.from({ length: Math.abs(count) }, (_, i) => ({
    from: start + dir * i,
    to: start + dir * (i + 1),
  }));
}

/** Where a list of hops ends: the last landing, or the start if there are none. */
export const landing = (start: number, steps: Step[]) => (steps.length ? steps.at(-1)!.to : start);

export type Order = "less" | "equal" | "greater";

/** How a compares with b on the line: less when a lies to the left. */
export function compare(a: number, b: number): Order {
  return a < b ? "less" : a === b ? "equal" : "greater";
}

/** The symbol for an order. */
export const SYMBOL: Record<Order, string> = { less: "<", equal: "=", greater: ">" };

export type Operation = "add" | "subtract";

/**
 * A sum or difference as moves: adding b moves b steps (left when b is
 * negative), and subtracting b adds its opposite.
 */
export function move(a: number, b: number, op: Operation) {
  const by = plain(op === "add" ? b : -b);
  const steps = hops(a, by);
  return { by, steps, result: landing(a, steps) };
}

/** A times table for m, from m × top down to m × (−top): each row and its product. */
export function pattern(m: number, top = 3): Array<{ k: number; product: number }> {
  const rows: Array<{ k: number; product: number }> = [];
  for (let k = top; k >= -top; k--) rows.push({ k, product: plain(m * k) });
  return rows;
}

/** How a product's sign follows from its factors: the rule of signs. */
export function signOf(factors: number[]): "positive" | "negative" | "zero" {
  if (factors.includes(0)) return "zero";
  return factors.filter((f) => f < 0).length % 2 === 0 ? "positive" : "negative";
}

/** The absolute value, by its definition in two cases. */
export const abs = (a: number) => plain(a >= 0 ? a : -a);

/** The distance between a and b on the line, counted step by step from the smaller to the larger. */
export function distance(a: number, b: number): number {
  let steps = 0;
  for (let x = Math.min(a, b); x < Math.max(a, b); x++) steps++;
  return steps;
}

/** The triangle inequality for a pair: both sides, and whether they are equal. */
export function triangle(a: number, b: number) {
  const sum = abs(a + b);
  const sizes = abs(a) + abs(b);
  return { sum, sizes, equal: sum === sizes, opposite: (a > 0 && b < 0) || (a < 0 && b > 0) };
}
