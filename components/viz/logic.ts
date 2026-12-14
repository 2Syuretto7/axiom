// A small parser and evaluator for formulas of sentential logic, shared by the logic visualisations.
// Conventions follow C1.1: ¬ applies only to what comes right after it; a chain of one binary
// connective (P ∧ Q ∧ R) groups from the left; different binary connectives need brackets.

export type Op = "∧" | "∨" | "→" | "↔";
export type Formula =
  | { k: "var"; name: string }
  | { k: "const"; value: boolean }
  | { k: "not"; a: Formula }
  | { k: "bin"; op: Op; a: Formula; b: Formula };

export type Parsed = { ok: true; f: Formula } | { ok: false; error: string };

const OPS: Record<string, Op> = { "∧": "∧", "&": "∧", "∨": "∨", "|": "∨", "→": "→", ">": "→", "↔": "↔", "=": "↔" };

function tokenize(src: string): string[] | string {
  const out: string[] = [];
  for (const ch of src) {
    if (/\s/.test(ch)) continue;
    if (/[A-Z]/.test(ch) || "()[]¬~!".includes(ch) || ch in OPS) out.push(ch === "~" || ch === "!" ? "¬" : ch in OPS ? OPS[ch] : ch === "[" ? "(" : ch === "]" ? ")" : ch);
    else return `"${ch}" is not a symbol of the language`;
  }
  return out;
}

export function parse(src: string): Parsed {
  const t = tokenize(src);
  if (typeof t === "string") return { ok: false, error: t };
  if (t.length === 0) return { ok: false, error: "nothing written yet" };
  let i = 0;
  const fail = (e: string): never => {
    throw new Error(e);
  };
  function unary(): Formula {
    const s = t[i] as string | undefined;
    if (s === undefined) return fail("the formula ends where a statement is needed");
    if (s === "¬") {
      i++;
      return { k: "not", a: unary() };
    }
    if (s === "(") {
      i++;
      const f = expr();
      if (t[i] !== ")") fail("a bracket is opened and never closed");
      i++;
      if (t[i] && /[A-Z(¬]/.test(t[i] as string)) fail("two statements stand side by side after a bracket with no connective between them");
      return f;
    }
    if (/[A-Z]/.test(s)) {
      i++;
      if (t[i] && /[A-Z(¬]/.test(t[i] as string)) fail(`two statements stand side by side after ${s} with no connective between them`);
      return { k: "var", name: s };
    }
    if (s === ")") return fail("a closing bracket comes where a statement is needed");
    return fail(`${s} must stand between two statements`);
  }
  function expr(): Formula {
    let f = unary();
    let op: Op | null = null;
    while (i < t.length && (t[i] as string) in OPS) {
      const o = t[i] as Op;
      if (op && o !== op) fail(`${op} and ${o} are mixed without brackets, so the grouping is ambiguous`);
      op = o;
      i++;
      if ((o === "→" || o === "↔") && f.k === "bin" && f.op === o) fail(`a chain of ${o} needs brackets to say how it groups`);
      f = { k: "bin", op: o, a: f, b: unary() };
    }
    return f;
  }
  try {
    const f = expr();
    if (i < t.length) fail(t[i] === ")" ? "a bracket is closed that was never opened" : "something is left over at the end");
    return { ok: true, f };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

export function vars(f: Formula, acc: Set<string> = new Set()): string[] {
  if (f.k === "var") acc.add(f.name);
  else if (f.k === "not") vars(f.a, acc);
  else if (f.k === "bin") {
    vars(f.a, acc);
    vars(f.b, acc);
  }
  return [...acc].sort();
}

export function evaluate(f: Formula, v: Record<string, boolean>): boolean {
  switch (f.k) {
    case "var":
      return v[f.name];
    case "const":
      return f.value;
    case "not":
      return !evaluate(f.a, v);
    case "bin": {
      const a = evaluate(f.a, v);
      const b = evaluate(f.b, v);
      if (f.op === "∧") return a && b;
      if (f.op === "∨") return a || b;
      if (f.op === "→") return !a || b;
      return a === b;
    }
  }
}

/** Writes a formula back out with only the brackets the conventions need. */
export function show(f: Formula, inner = false): string {
  if (f.k === "var") return f.name;
  if (f.k === "const") return f.value ? "T" : "F";
  if (f.k === "not") return `¬${show(f.a, true)}`;
  const left = f.a.k === "bin" && f.a.op === f.op && (f.op === "∧" || f.op === "∨") ? show(f.a, false) : show(f.a, true);
  const s = `${left} ${f.op} ${show(f.b, true)}`;
  return inner ? `(${s})` : s;
}

/** The subformulas of f, smallest first, each once: the columns of a truth table. */
export function subformulas(f: Formula): Formula[] {
  const out: Formula[] = [];
  const seen = new Set<string>();
  const walk = (g: Formula) => {
    if (g.k === "not") walk(g.a);
    if (g.k === "bin") {
      walk(g.a);
      walk(g.b);
    }
    const key = show(g);
    if (!seen.has(key)) {
      seen.add(key);
      out.push(g);
    }
  };
  walk(f);
  return out;
}

/** Every assignment of truth values to the letters, in textbook order (F before T, the last letter changing fastest). */
export function rows(names: string[]): Record<string, boolean>[] {
  const n = names.length;
  return Array.from({ length: 2 ** n }, (_, r) =>
    Object.fromEntries(names.map((name, j) => [name, ((r >> (n - 1 - j)) & 1) === 1])),
  );
}

export const tf = (b: boolean) => (b ? "T" : "F");
