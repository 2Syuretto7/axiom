/**
 * Division as undoing multiplication: a ÷ b asks for the whole number q with
 * q × b = a. The undo machine tries every q in a range and keeps those that
 * work. For b other than 0 at most one works; for b = 0 either none does or,
 * when a is 0 too, every one does.
 */

export const TRIES = 13;

export type Undo =
  { kind: "one"; q: number } | { kind: "none"; reason: "remainder" | "zero" } | { kind: "every" };

export function candidates(a: number, b: number): number[] {
  return Array.from({ length: TRIES }, (_, q) => q).filter((q) => q * b === a);
}

export function undo(a: number, b: number): Undo {
  if (b === 0) return a === 0 ? { kind: "every" } : { kind: "none", reason: "zero" };
  return a % b === 0 ? { kind: "one", q: a / b } : { kind: "none", reason: "remainder" };
}
