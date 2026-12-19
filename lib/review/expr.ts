// A small reader and evaluator for the formulas a review answer may be: plain text such as
// "3x^2 + 1" or "sqrt(x)/2", or LaTeX such as "\frac{3}{4}x^{2}". Two formulas are the same
// answer when they agree at many random points. Code checks generated answers with it, and
// marks the learner's typed formulas with it. It never runs anything but arithmetic.

type Node =
  | { t: "num"; v: number }
  | { t: "var"; name: string }
  | { t: "neg"; a: Node }
  | { t: "bin"; op: "+" | "-" | "*" | "/" | "^"; a: Node; b: Node }
  | { t: "fn"; name: string; args: Node[] }
  | { t: "fact"; a: Node };

const FUNCTIONS = new Set([
  "sin", "cos", "tan", "sec", "csc", "cot", "arcsin", "arccos", "arctan", "asin", "acos", "atan",
  "sinh", "cosh", "tanh", "ln", "log", "exp", "sqrt", "abs", "floor", "ceil", "binom", "gcd", "lcm",
  "mod", "max", "min", "root",
]);
const CONSTANTS: Record<string, number> = { pi: Math.PI, e: Math.E };

type Token = { k: "num"; v: number } | { k: "id"; v: string } | { k: "op"; v: string };

export class ExprError extends Error {
  name = "ExprError";
}

/** Turns LaTeX into the plain form the reader takes. */
export function delatex(raw: string): string {
  let s = raw
    .normalize("NFKC")
    .replace(/\$/g, "")
    .replace(/\\left|\\right|\\big|\\Big|\\bigg|\\Bigg/g, "")
    .replace(/\\[,;:! ]|~/g, " ")
    .replace(/\\(cdot|times)/g, "*")
    .replace(/÷/g, "/")
    .replace(/[−–]/g, "-")
    .replace(/π/g, "pi")
    .replace(/√/g, "sqrt")
    .replace(/\\operatorname\{([a-z]+)\}/g, "$1")
    .replace(/\\mathrm\{([a-z]+)\}/g, "$1");
  // \frac{a}{b} (also \dfrac, \tfrac) and \binom{n}{k}, innermost first.
  for (let i = 0; i < 8; i++) {
    const next = s
      .replace(/\\[dt]?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, "(($1)/($2))")
      .replace(/\\[dt]?binom\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, "binom(($1),($2))")
      .replace(/\\sqrt\s*\[([^\]]*)\]\s*\{([^{}]*)\}/g, "root(($2),($1))")
      .replace(/\\sqrt\s*\{([^{}]*)\}/g, "sqrt(($1))");
    if (next === s) break;
    s = next;
  }
  s = s
    .replace(/\\(dfrac|tfrac|frac)\s*(\d)\s*(\d)/g, "(($2)/($3))")
    .replace(/\\([a-zA-Z]+)/g, "$1")
    .replace(/\{/g, "(")
    .replace(/\}/g, ")");
  return s;
}

function tokenize(src: string): Token[] {
  const out: Token[] = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    const num = /^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i.exec(src.slice(i));
    if (num && !(num[2] && /[a-z]/i.test(src[i + num[0].length] ?? ""))) {
      out.push({ k: "num", v: Number(num[0]) });
      i += num[0].length;
      continue;
    }
    const plain = /^\d+\.?\d*|^\.\d+/.exec(src.slice(i));
    if (plain) {
      out.push({ k: "num", v: Number(plain[0]) });
      i += plain[0].length;
      continue;
    }
    const word = /^[a-zA-Z]+/.exec(src.slice(i));
    const NAMES = [...FUNCTIONS, ...Object.keys(CONSTANTS)];
    if (word) {
      // A known name stands whole; any other run of letters is letters multiplied: "xy" is x·y.
      let w = word[0];
      i += w.length;
      while (w) {
        const name = NAMES
          .filter((n) => w.toLowerCase().startsWith(n))
          .sort((a, b) => b.length - a.length)[0];
        if (name) {
          out.push({ k: "id", v: name });
          w = w.slice(name.length);
        } else {
          out.push({ k: "id", v: w[0] });
          w = w.slice(1);
        }
      }
      continue;
    }
    if ("+-*/^(),!|".includes(c)) {
      out.push({ k: "op", v: c });
      i++;
      continue;
    }
    if (c === "[") {
      out.push({ k: "op", v: "(" });
      i++;
      continue;
    }
    if (c === "]") {
      out.push({ k: "op", v: ")" });
      i++;
      continue;
    }
    throw new ExprError(`cannot read "${c}"`);
  }
  return out;
}

/** Puts in the multiplication that is written by juxtaposition: 2x, x(x+1), (a)(b), 2 sin x. */
function implicit(tokens: Token[]): Token[] {
  const out: Token[] = [];
  const ends = (t: Token | undefined) =>
    !!t && (t.k === "num" || (t.k === "id" && !FUNCTIONS.has(t.v)) || (t.k === "op" && (t.v === ")" || t.v === "!")));
  const starts = (t: Token) => t.k === "num" || t.k === "id" || (t.k === "op" && t.v === "(");
  for (const t of tokens) {
    if (ends(out.at(-1)) && starts(t)) out.push({ k: "op", v: "*" });
    out.push(t);
  }
  return out;
}

class Parser {
  i = 0;
  constructor(private tokens: Token[]) {}
  peek() {
    return this.tokens[this.i];
  }
  next() {
    return this.tokens[this.i++];
  }
  isOp(v: string) {
    const t = this.peek();
    return t?.k === "op" && t.v === v;
  }
  expect(v: string) {
    if (!this.isOp(v)) throw new ExprError(`expected "${v}"`);
    this.i++;
  }
  parse(): Node {
    const n = this.sum();
    if (this.i < this.tokens.length) throw new ExprError("unexpected text at the end");
    return n;
  }
  sum(): Node {
    let a = this.product();
    while (this.isOp("+") || this.isOp("-")) {
      const op = this.next().v as "+" | "-";
      a = { t: "bin", op, a, b: this.product() };
    }
    return a;
  }
  product(): Node {
    let a = this.unary();
    while (this.isOp("*") || this.isOp("/")) {
      const op = this.next().v as "*" | "/";
      a = { t: "bin", op, a, b: this.unary() };
    }
    return a;
  }
  unary(): Node {
    if (this.isOp("-")) {
      this.i++;
      return { t: "neg", a: this.unary() };
    }
    if (this.isOp("+")) {
      this.i++;
      return this.unary();
    }
    return this.power();
  }
  power(): Node {
    const base = this.postfix();
    if (this.isOp("^")) {
      this.i++;
      return { t: "bin", op: "^", a: base, b: this.unary() };
    }
    return base;
  }
  postfix(): Node {
    let a = this.atom();
    while (this.isOp("!")) {
      this.i++;
      a = { t: "fact", a };
    }
    return a;
  }
  atom(): Node {
    const t = this.next();
    if (!t) throw new ExprError("the formula ends too soon");
    if (t.k === "num") return { t: "num", v: t.v };
    if (t.k === "op" && t.v === "(") {
      const n = this.sum();
      this.expect(")");
      return n;
    }
    if (t.k === "op" && t.v === "|") {
      const n = this.sum();
      this.expect("|");
      return { t: "fn", name: "abs", args: [n] };
    }
    if (t.k === "id") {
      if (FUNCTIONS.has(t.v)) {
        // sin^2 x means (sin x)^2.
        let power: Node | null = null;
        if (this.isOp("^")) {
          this.i++;
          power = this.postfix();
        }
        let args: Node[];
        if (this.isOp("(")) {
          this.i++;
          args = [this.sum()];
          while (this.isOp(",")) {
            this.i++;
            args.push(this.sum());
          }
          this.expect(")");
        } else {
          args = [this.power()];
        }
        const call: Node = { t: "fn", name: t.v, args };
        return power ? { t: "bin", op: "^", a: call, b: power } : call;
      }
      if (t.v in CONSTANTS) return { t: "num", v: CONSTANTS[t.v] };
      return { t: "var", name: t.v };
    }
    throw new ExprError(`unexpected "${t.v}"`);
  }
}

/** Drops "y =" or "f(x) =" in front of a formula. */
function rightSide(s: string): string {
  const parts = s.split("=");
  if (parts.length === 2 && /^\s*([a-zA-Z]('|_\w+)?|[a-zA-Z]\s*\(\s*[a-zA-Z]\s*\))\s*$/.test(parts[0])) return parts[1];
  return s;
}

export function parseExpr(raw: string): Node {
  const src = rightSide(delatex(raw)).trim();
  if (!src) throw new ExprError("empty");
  if (src.length > 400) throw new ExprError("too long");
  return new Parser(implicit(tokenize(src))).parse();
}

export function variables(node: Node, into = new Set<string>()): Set<string> {
  if (node.t === "var") into.add(node.name);
  else if (node.t === "neg" || node.t === "fact") variables(node.a, into);
  else if (node.t === "bin") {
    variables(node.a, into);
    variables(node.b, into);
  } else if (node.t === "fn") node.args.forEach((a) => variables(a, into));
  return into;
}

function factorial(n: number): number {
  if (!Number.isInteger(n) || n < 0 || n > 170) return NaN;
  let r = 1;
  for (let k = 2; k <= n; k++) r *= k;
  return r;
}

function gcd(a: number, b: number): number {
  if (!Number.isInteger(a) || !Number.isInteger(b)) return NaN;
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}

function binom(n: number, k: number): number {
  if (!Number.isInteger(n) || !Number.isInteger(k)) return NaN;
  if (k < 0 || k > n) return 0;
  let r = 1;
  for (let i = 1; i <= Math.min(k, n - k); i++) r = (r * (n - i + 1)) / i;
  return Math.round(r);
}

export function evaluate(node: Node, env: Record<string, number> = {}): number {
  switch (node.t) {
    case "num":
      return node.v;
    case "var":
      if (!(node.name in env)) throw new ExprError(`no value for ${node.name}`);
      return env[node.name];
    case "neg":
      return -evaluate(node.a, env);
    case "fact":
      return factorial(evaluate(node.a, env));
    case "bin": {
      const a = evaluate(node.a, env);
      const b = evaluate(node.b, env);
      if (node.op === "+") return a + b;
      if (node.op === "-") return a - b;
      if (node.op === "*") return a * b;
      if (node.op === "/") return a / b;
      // A negative base with an odd-denominator fraction: the real root.
      if (a < 0 && !Number.isInteger(b)) {
        for (const d of [3, 5, 7]) {
          const n = Math.round(b * d);
          if (Math.abs(b * d - n) < 1e-12 && n % 2 !== 0) return (n % 2 ? -1 : 1) * Math.pow(-a, b);
        }
      }
      return Math.pow(a, b);
    }
    case "fn": {
      const v = node.args.map((a) => evaluate(a, env));
      const x = v[0];
      const one = (f: (x: number) => number) => (v.length === 1 ? f(x) : NaN);
      const two = (f: (a: number, b: number) => number) => (v.length === 2 ? f(v[0], v[1]) : NaN);
      switch (node.name) {
        case "sin": return one(Math.sin);
        case "cos": return one(Math.cos);
        case "tan": return one(Math.tan);
        case "sec": return one((t) => 1 / Math.cos(t));
        case "csc": return one((t) => 1 / Math.sin(t));
        case "cot": return one((t) => 1 / Math.tan(t));
        case "arcsin": case "asin": return one(Math.asin);
        case "arccos": case "acos": return one(Math.acos);
        case "arctan": case "atan": return one(Math.atan);
        case "sinh": return one(Math.sinh);
        case "cosh": return one(Math.cosh);
        case "tanh": return one(Math.tanh);
        case "ln": return one(Math.log);
        case "log": return v.length === 2 ? Math.log(v[1]) / Math.log(v[0]) : one(Math.log);
        case "exp": return one(Math.exp);
        case "sqrt": return one(Math.sqrt);
        case "root": return two((a, n) => (a < 0 && n % 2 === 1 ? -Math.pow(-a, 1 / n) : Math.pow(a, 1 / n)));
        case "abs": return one(Math.abs);
        case "floor": return one(Math.floor);
        case "ceil": return one(Math.ceil);
        case "binom": return two(binom);
        case "gcd": return two(gcd);
        case "lcm": return two((a, b) => (a && b ? Math.abs(a * b) / gcd(a, b) : 0));
        case "mod": return two((a, b) => (Number.isInteger(a) && Number.isInteger(b) && b ? ((a % b) + Math.abs(b)) % Math.abs(b) : NaN));
        case "max": return v.length ? Math.max(...v) : NaN;
        case "min": return v.length ? Math.min(...v) : NaN;
      }
      throw new ExprError(`unknown function ${node.name}`);
    }
  }
}

/** The value of a formula with no letters in it, or null. */
export function valueOf(raw: string): number | null {
  try {
    const node = parseExpr(raw);
    if (variables(node).size) return null;
    const v = evaluate(node);
    return Number.isFinite(v) ? v : null;
  } catch {
    return null;
  }
}

export const close = (a: number, b: number, rel = 1e-7) => Math.abs(a - b) <= rel * Math.max(1, Math.abs(a), Math.abs(b));

/** A seeded generator, so a check gives the same verdict every time it runs. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

/**
 * Whether two formulas are the same: equal at a dozen random points (only real-valued points
 * count). Null when either cannot be read, or too few points give real values to tell.
 */
export function sameFormula(a: string, b: string): boolean | null {
  let na: Node;
  let nb: Node;
  try {
    na = parseExpr(a);
    nb = parseExpr(b);
  } catch {
    return null;
  }
  const vars = [...new Set([...variables(na), ...variables(nb)])];
  const random = rng(20261219);
  let agree = 0;
  for (let i = 0; i < 40 && agree < 12; i++) {
    const env: Record<string, number> = {};
    // Points away from zero and from whole numbers, where formulas rarely coincide by chance.
    for (const v of vars) env[v] = (random() < 0.25 ? -1 : 1) * (0.3 + random() * 2.4);
    let x: number;
    let y: number;
    try {
      x = evaluate(na, env);
      y = evaluate(nb, env);
    } catch {
      return null;
    }
    const xf = Number.isFinite(x);
    const yf = Number.isFinite(y);
    if (!xf && !yf) continue;
    if (xf !== yf) return false;
    if (!close(x, y, 1e-6)) return false;
    agree++;
    if (!vars.length) return true;
  }
  return agree >= 6 ? true : null;
}
