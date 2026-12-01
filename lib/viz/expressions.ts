/**
 * Working out an expression one operation at a time, by the agreed order:
 * the innermost brackets first; then powers; then multiplication and
 * division from left to right; then addition and subtraction from left to
 * right. Each step replaces one operation and its two numbers by the result.
 */

export type Token = number | "+" | "−" | "×" | "÷" | "^" | "(" | ")";

const RANK: Record<string, number> = { "^": 3, "×": 2, "÷": 2, "+": 1, "−": 1 };

export function tokenise(text: string): Token[] {
  const out: Token[] = [];
  for (const m of text.matchAll(/\d+|[-+×÷^()−]/g)) {
    const t = m[0];
    out.push(/\d/.test(t) ? Number(t) : t === "-" ? "−" : (t as Token));
  }
  return out;
}

export function write(tokens: Token[]): string {
  return tokens
    .map((t, i) => {
      if (t === "(") return "(";
      if (t === ")") return ")";
      const prev = tokens[i - 1];
      const space = i > 0 && prev !== "(" ? " " : "";
      return `${space}${t}`;
    })
    .join("")
    .replace(/ \)/g, ")");
}

function calc(a: number, op: Token, b: number): number {
  switch (op) {
    case "+":
      return a + b;
    case "−":
      return a - b;
    case "×":
      return a * b;
    case "÷":
      return a / b;
    case "^":
      return a ** b;
  }
  throw new Error(`not an operation: ${String(op)}`);
}

/** The index of the operation to do next, or -1 when only a number is left. */
export function nextOperation(tokens: Token[]): number {
  // The innermost bracket pair: the last "(" before the first ")".
  let from = 0;
  let to = tokens.length;
  const close = tokens.indexOf(")");
  if (close !== -1) {
    to = close;
    from = tokens.lastIndexOf("(", close) + 1;
  }
  let best = -1;
  for (let i = from; i < to; i++) {
    const t = tokens[i];
    if (typeof t === "number" || !(t in RANK)) continue;
    // Powers go right to left (2^3^2 is 2^9); the others left to right.
    if (best === -1 || RANK[t] > RANK[tokens[best] as string]) best = i;
    else if (t === "^" && tokens[best] === "^") best = i;
  }
  return best;
}

export type Step = { tokens: Token[]; did: string | null };

/** One step: do the next operation, and drop brackets left around a lone number. */
export function step(tokens: Token[]): Step {
  const i = nextOperation(tokens);
  if (i === -1) {
    const bare = tokens.filter((t) => t !== "(" && t !== ")");
    return { tokens: bare, did: bare.length === tokens.length ? null : "remove the brackets" };
  }
  const [a, op, b] = [tokens[i - 1] as number, tokens[i], tokens[i + 1] as number];
  const value = calc(a, op, b);
  let next: Token[] = [...tokens.slice(0, i - 1), value, ...tokens.slice(i + 2)];
  // (5) becomes 5.
  next = next.filter(
    (t, j) => !((t === "(" && next[j + 2] === ")") || (t === ")" && next[j - 2] === "(")),
  );
  return { tokens: next, did: `${a} ${op} ${b} = ${value}` };
}

/** Every stage from the expression to its value. */
export function allSteps(text: string): Step[] {
  const steps: Step[] = [{ tokens: tokenise(text), did: null }];
  for (;;) {
    const s = step(steps[steps.length - 1].tokens);
    if (s.did === null) return steps;
    steps.push(s);
  }
}
