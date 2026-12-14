"use client";

import { useState } from "react";
import { Controls, Readout, Viz } from "./parts";

type F =
  | { k: "atom"; s: string; neg?: string }
  | { k: "not"; a: F }
  | { k: "bin"; op: "∧" | "∨" | "→"; a: F; b: F }
  | { k: "q"; q: "∀" | "∃"; v: string; dom?: string; a: F };

const atom = (s: string, neg?: string): F => ({ k: "atom", s, neg });
const not = (a: F): F => ({ k: "not", a });
const and = (a: F, b: F): F => ({ k: "bin", op: "∧", a, b });
const or = (a: F, b: F): F => ({ k: "bin", op: "∨", a, b });
const imp = (a: F, b: F): F => ({ k: "bin", op: "→", a, b });
const all = (v: string, a: F, dom?: string): F => ({ k: "q", q: "∀", v, dom, a });
const some = (v: string, a: F, dom?: string): F => ({ k: "q", q: "∃", v, dom, a });

/** Atoms written like P(x) need no brackets after a quantifier or ¬; atoms like x < y do. */
const callLike = (s: string) => /^[A-Z]\w*\(.*\)$/.test(s);

/** Print a formula. ctx says where it sits: at the top, inside a connective, or after ¬ or a quantifier. */
function show(f: F, ctx: "top" | "bin" | "prefix" = "top"): string {
  switch (f.k) {
    case "atom":
      return ctx === "prefix" && !callLike(f.s) ? `(${f.s})` : f.s;
    case "not":
      return `¬${show(f.a, "prefix")}`;
    case "bin": {
      const s = `${show(f.a, "bin")} ${f.op} ${show(f.b, "bin")}`;
      return ctx === "top" ? s : `(${s})`;
    }
    case "q": {
      const head = `${f.q}${f.v}${f.dom ? ` ${f.dom}` : ""}`;
      const body = show(f.a, "prefix");
      const gap = f.dom || (f.a.k === "q" && f.a.dom) || (f.a.k === "not" && f.a.a.k === "q" && f.a.a.dom) || (f.a.k === "atom" && callLike(f.a.s)) ? " " : "";
      return head + gap + body;
    }
  }
}

/** One step of pushing ¬ inwards, at the outermost place where a law applies. */
function step(f: F): { f: F; law: string } | null {
  if (f.k === "not") {
    const a = f.a;
    if (a.k === "not") return { f: a.a, law: "by the double negation law" };
    if (a.k === "q")
      return {
        f: { k: "q", q: a.q === "∀" ? "∃" : "∀", v: a.v, dom: a.dom, a: not(a.a) },
        law: a.dom ? "by the bounded quantifier negation law" : "by the quantifier negation law",
      };
    if (a.k === "bin") {
      if (a.op === "∧") return { f: or(not(a.a), not(a.b)), law: "by De Morgan's law" };
      if (a.op === "∨") return { f: and(not(a.a), not(a.b)), law: "by De Morgan's law" };
      return { f: and(a.a, not(a.b)), law: "since ¬(P → Q) is equivalent to P ∧ ¬Q (conditional law, De Morgan, double negation)" };
    }
    if (a.k === "atom" && a.neg) return { f: atom(a.neg), law: `since ¬(${a.s}) means ${a.neg}` };
    return null;
  }
  if (f.k === "q") {
    const r = step(f.a);
    return r ? { f: { ...f, a: r.f }, law: r.law } : null;
  }
  if (f.k === "bin") {
    const r = step(f.a);
    if (r) return { f: { ...f, a: r.f }, law: r.law };
    const s = step(f.b);
    if (s) return { f: { ...f, b: s.f }, law: s.law };
  }
  return null;
}

/** After the ¬ signs are pushed in, turn ¬P ∨ Q back into P → Q, which usually reads better. */
function tidy(f: F): { f: F; law: string } | null {
  if (f.k === "bin" && f.op === "∨" && f.a.k === "not")
    return { f: imp(f.a.a, f.b), law: "by the conditional law, to make it read more easily" };
  if (f.k === "q") {
    const r = tidy(f.a);
    return r ? { f: { ...f, a: r.f }, law: r.law } : null;
  }
  if (f.k === "bin") {
    const r = tidy(f.a);
    if (r) return { f: { ...f, a: r.f }, law: r.law };
    const s = tidy(f.b);
    if (s) return { f: { ...f, b: s.f }, law: s.law };
  }
  return null;
}

const next = (f: F) => step(f) ?? tidy(f);

const PRESETS: { name: string; start: F; says: string; ends: string }[] = [
  {
    name: "A ⊆ B",
    start: not(all("x", imp(atom("x ∈ A"), atom("x ∈ B", "x ∉ B")))),
    says: "A is not a subset of B.",
    ends: "There is something in A that is not in B.",
  },
  {
    name: "A relative",
    start: not(all("x", some("y", and(atom("R(x, y)"), not(atom("L(x, y)")))))),
    says: "It is not true that everyone has a relative they don't like.",
    ends: "Someone likes all their relatives.",
  },
  {
    name: "No largest",
    start: not(all("x", some("y", atom("x < y", "x ≥ y")))),
    says: "It is not true that for every natural number there is a bigger one.",
    ends: "Some natural number is at least as big as every natural number.",
  },
  {
    name: "Largest prime",
    start: not(some("x", and(atom("P(x)"), all("y", imp(atom("P(y)"), atom("y ≤ x", "y > x")))))),
    says: "There is no largest prime (P(x): x is prime).",
    ends: "Every prime has a bigger prime.",
  },
  {
    name: "Limit",
    start: not(all("ε", some("N", all("n", atom("|aₙ − L| < ε", "|aₙ − L| ≥ ε"), "≥ N")), "> 0")),
    says: "The sequence aₙ does not tend to L.",
    ends: "There is a tolerance ε > 0 such that, however late you start, some term from there on is at least ε away from L.",
  },
];

/** Push a negation inwards one law at a time. */
export function Negate() {
  const [pick, setPick] = useState(0);
  const p = PRESETS[pick];
  const [steps, setSteps] = useState<{ f: F; law: string }[]>([]);
  const cur = steps.length ? steps[steps.length - 1].f : p.start;
  const nxt = next(cur);
  const choose = (i: number) => {
    setPick(i);
    setSteps([]);
  };
  const runAll = () => {
    const out = [...steps];
    let f = cur;
    for (let r = next(f); r; r = next(f)) {
      out.push(r);
      f = r.f;
    }
    setSteps(out);
  };
  return (
    <Viz>
      <Controls>
        <div className="choice" role="group" aria-label="Statement">
          {PRESETS.map((q, i) => (
            <button
              key={q.name}
              type="button"
              className="choice-option"
              aria-pressed={i === pick}
              onClick={() => choose(i)}
            >
              {q.name}
            </button>
          ))}
        </div>
      </Controls>
      <ol className="neg-steps">
        <li>
          <span className="neg-formula">{show(p.start)}</span>
          <span className="neg-law">{p.says}</span>
        </li>
        {steps.map((s, i) => (
          <li key={i}>
            <span className="neg-formula">{show(s.f)}</span>
            <span className="neg-law">{s.law}</span>
          </li>
        ))}
      </ol>
      <Controls>
        <button type="button" className="viz-button" disabled={!nxt} onClick={() => nxt && setSteps([...steps, nxt])}>
          Next step
        </button>
        <button type="button" className="viz-button" disabled={!nxt} onClick={runAll}>
          All steps
        </button>
        <button type="button" className="viz-button" disabled={!steps.length} onClick={() => setSteps([])}>
          Start again
        </button>
      </Controls>
      <Readout>
        {nxt
          ? "The ¬ is still outside something it can pass through. Before you press Next step, guess which law comes next."
          : `No ¬ is left in front of a quantifier or connective, so we are done. In words: ${p.ends}`}
      </Readout>
    </Viz>
  );
}
