/**
 * Small helpers the Foundations 1 generators share: answer specs, typeset
 * numbers and plain-English plurals.
 */
import type { AnswerSpec } from "@/lib/assess/answers";

export const integer = (n: number): AnswerSpec => ({
  kind: "expression",
  expected: String(n),
  form: "integer",
});

export const math = (x: number | string) => `$${x}$`;

/** A number as the lessons typeset it: $1{,}200$ from a thousand up. */
export const big = (n: number): string =>
  Math.abs(n) < 1000 ? String(n) : String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "{,}");

/** Capitalised, for the start of a sentence. */
export const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Each as its own formula, so a line can break between them on a narrow screen. */
export const each = (xs: Array<number | string>) =>
  xs.length === 1 ? math(xs[0]) : `${xs.slice(0, -1).map(math).join(", ")} and ${math(xs.at(-1)!)}`;

/** "1 hop", "3 hops". */
export const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export const range = (a: number, b: number) =>
  Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);

/** The tens digit and the ones digit of a number below 100. */
export const split = (n: number) => [Math.floor(n / 10), n % 10] as const;

/** The first multiple of ten above n. */
export const nextTen = (n: number) => (Math.floor(n / 10) + 1) * 10;

/** A choice answer over the template's own options, with the right one marked. */
export const choose = (options: string[], right: string): AnswerSpec => ({
  kind: "choice",
  options,
  correct: [options.indexOf(right)],
});

export const NAMES = [
  ["Asha", "Ravi"],
  ["Meena", "Tom"],
  ["Priya", "Sam"],
  ["Kabir", "Leela"],
  ["Anil", "Rosa"],
] as const;
