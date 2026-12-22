"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { sup } from "./poly";

/** Polynomials in x₁, x₂, x₃ as maps from "a,b,c" to a coefficient. */
type M = Map<string, number>;
const plus = (f: M, g: M, c = 1): M => {
  const out = new Map(f);
  g.forEach((v, k) => {
    const n = (out.get(k) ?? 0) + c * v;
    if (n) out.set(k, n);
    else out.delete(k);
  });
  return out;
};
const times = (f: M, g: M): M => {
  let out: M = new Map();
  f.forEach((v, k) => {
    const a = k.split(",").map(Number);
    const part: M = new Map();
    g.forEach((w, l) => part.set(l.split(",").map((b, i) => Number(b) + a[i]).join(","), v * w));
    out = plus(out, part);
  });
  return out;
};
const pow = (f: M, n: number): M => (n === 0 ? new Map([["0,0,0", 1]]) : times(f, pow(f, n - 1)));
const poly = (t: [number, string][]): M => new Map(t.map(([c, k]) => [k, c]));
const S = [poly([[1, "1,0,0"], [1, "0,1,0"], [1, "0,0,1"]]), poly([[1, "1,1,0"], [1, "1,0,1"], [1, "0,1,1"]]), poly([[1, "1,1,1"]])];
const X = [poly([[1, "1,0,0"]]), poly([[1, "0,1,0"]]), poly([[1, "0,0,1"]])];
const sum = (n: number) => X.map((x) => pow(x, n)).reduce((a, b) => plus(a, b));
const diff = (i: number, j: number) => plus(X[i], X[j], -1);

const EX: Record<string, { label: string; f: () => M }> = {
  p2: { label: "sum of squares", f: () => sum(2) },
  p3: { label: "sum of cubes", f: () => sum(3) },
  mixed: { label: "sum of xᵢ²xⱼ", f: () => plus(times(sum(2), sum(1)), sum(3), -1) },
  p4: { label: "sum of 4th powers", f: () => sum(4) },
  disc: { label: "discriminant", f: () => pow(times(times(diff(0, 1), diff(0, 2)), diff(1, 2)), 2) },
};
const lead = (f: M) => [...f.keys()].sort((a, b) => {
  const [p, q] = [a.split(",").map(Number), b.split(",").map(Number)];
  return q[0] - p[0] || q[1] - p[1] || q[2] - p[2];
});
const mono = (e: number[], v: string) => e.map((k, i) => (k ? `${v}${"₁₂₃"[i]}${k > 1 ? sup(k) : ""}` : "")).join("") || "1";
const signed = (terms: [number, string][]) =>
  terms.map(([c, m], i) => `${c < 0 ? (i ? " − " : "−") : i ? " + " : ""}${Math.abs(c) === 1 && m !== "1" ? "" : Math.abs(c)}${m === "1" ? "" : m}`).join("") || "0";

function run(f0: M) {
  const steps: { f: M; term: [number, string] | null; e: number[] }[] = [];
  let f = f0;
  while (f.size && steps.length < 12) {
    const k = lead(f)[0];
    const a = k.split(",").map(Number);
    const c = f.get(k) as number;
    const e = [a[0] - a[1], a[1] - a[2], a[2]];
    steps.push({ f, term: [c, mono(e, "s")], e: a });
    f = plus(f, times(times(pow(S[0], e[0]), pow(S[1], e[1])), pow(S[2], e[2])), -c);
  }
  steps.push({ f, term: null, e: [] });
  return steps;
}

/** Dummit and Foote 14.6, exercise 38: write a symmetric polynomial in s₁, s₂, s₃ by removing leading terms. */
export function SymmetricReduction() {
  const [k, setK] = useState("mixed");
  const [n, setN] = useState(0);
  const steps = run(EX[k].f());
  const i = Math.min(n, steps.length - 1);
  const now = steps[i];
  const keys = lead(now.f);
  const shown = signed(keys.map((m) => [now.f.get(m) as number, mono(m.split(",").map(Number), "x")]));
  const got = steps.slice(0, i).map((s) => s.term as [number, string]);
  return (
    <Viz label="removing leading terms">
      <Controls>
        <Choice label="Symmetric polynomial" value={k} onChange={(v) => (setK(v), setN(0))} options={Object.keys(EX).map((v) => ({ value: v, label: EX[v].label }))} />
      </Controls>
      <Controls>
        <Stepper label="step" value={i} min={0} max={steps.length - 1} onChange={setN} />
      </Controls>
      <Readout>What is left: {shown}</Readout>
      <Readout>
        {now.term
          ? `The leading exponents are (${now.e.join(", ")}). Their differences give the product ${signed([now.term])}, which is subtracted next. `
          : "Nothing is left: the polynomial is written completely in s₁, s₂, s₃. "}
        So far: {got.length ? signed(got) : "0"}.
      </Readout>
    </Viz>
  );
}
