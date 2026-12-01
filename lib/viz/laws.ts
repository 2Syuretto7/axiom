/**
 * The law tester's arithmetic on whole numbers. Subtraction that would go
 * below zero has no whole-number answer, and a division that does not come
 * out exactly leaves a remainder; either way the result is not a single
 * whole number, which is what makes the two sides of a law differ.
 */

export type Op = "+" | "×" | "−" | "÷";
export type Law = "order" | "grouping";

/** A whole number, a quotient with a remainder, or nothing at all. */
export type Value =
  | { kind: "whole"; n: number }
  | { kind: "remainder"; q: number; r: number }
  | { kind: "none"; why: string };

export const whole = (n: number): Value => ({ kind: "whole", n });

export function apply(op: Op, a: Value, b: Value): Value {
  if (a.kind !== "whole") return a;
  if (b.kind !== "whole") return b;
  const [x, y] = [a.n, b.n];
  switch (op) {
    case "+":
      return whole(x + y);
    case "×":
      return whole(x * y);
    case "−":
      return x >= y ? whole(x - y) : { kind: "none", why: `you cannot take ${y} from ${x}` };
    case "÷":
      if (y === 0) return { kind: "none", why: "nothing can be divided by 0" };
      return x % y === 0 ? whole(x / y) : { kind: "remainder", q: Math.floor(x / y), r: x % y };
  }
}

export function show(v: Value): string {
  if (v.kind === "whole") return String(v.n);
  if (v.kind === "remainder") return `${v.q} r ${v.r}`;
  return "no whole number";
}

export function same(a: Value, b: Value): boolean {
  return a.kind === "whole" && b.kind === "whole" && a.n === b.n;
}

export type Sides = { left: string; right: string; leftValue: Value; rightValue: Value };

/** The two sides a law says are equal, written out and worked out. */
export function sides(op: Op, law: Law, a: number, b: number, c: number): Sides {
  if (law === "order") {
    return {
      left: `${a} ${op} ${b}`,
      right: `${b} ${op} ${a}`,
      leftValue: apply(op, whole(a), whole(b)),
      rightValue: apply(op, whole(b), whole(a)),
    };
  }
  return {
    left: `(${a} ${op} ${b}) ${op} ${c}`,
    right: `${a} ${op} (${b} ${op} ${c})`,
    leftValue: apply(op, apply(op, whole(a), whole(b)), whole(c)),
    rightValue: apply(op, whole(a), apply(op, whole(b), whole(c))),
  };
}
