"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot } from "./plot";

type Key = "alt" | "sinn" | "euler" | "root" | "newton" | "fib" | "osc";
type Seq = { name: string; a: (n: number) => number; L: number | null; Lname: string; ymin: number; ymax: number; note: string };
const fibRatio = (n: number) => { let r = 1; for (let i = 1; i < n; i++) r = 1 + 1 / r; return r; };
const newton = (n: number) => { let x = 1; for (let i = 1; i < n; i++) x = x - (x * x - 2) / (2 * x); return x; };
const SEQS: Record<Key, Seq> = {
  alt: { name: "(−1)ⁿ / n", a: (n) => (n % 2 ? -1 : 1) / n, L: 0, Lname: "0", ymin: -1.1, ymax: 0.6, note: "The terms hop from side to side of 0, but the hops shrink, so they eventually stay in any band." },
  sinn: { name: "sin(n) / n", a: (n) => Math.sin(n) / n, L: 0, Lname: "0", ymin: -0.3, ymax: 0.9, note: "Squeezed between −1/n and 1/n, so the limit is 0, although sin n itself never settles." },
  euler: { name: "(1 + 1/n)ⁿ", a: (n) => Math.pow(1 + 1 / n, n), L: Math.E, Lname: "e", ymin: 1.9, ymax: 2.8, note: "Increasing and bounded above by 3, so it converges by the monotone convergence theorem; the limit is e. Convergence is slow: the error is about e/(2n)." },
  root: { name: "n^(1/n)", a: (n) => Math.pow(n, 1 / n), L: 1, Lname: "1", ymin: 0.9, ymax: 1.5, note: "It rises to a peak at n = 3 and then decreases towards 1, since ln(n)/n → 0." },
  newton: { name: "Newton's method for √2", a: newton, L: Math.SQRT2, Lname: "√2", ymin: 0.95, ymax: 1.55, note: "x₁ = 1 and xₙ₊₁ = xₙ − (xₙ² − 2)/(2xₙ). The number of correct digits roughly doubles at each step, so almost every band is entered by n = 5." },
  fib: { name: "Fibonacci ratios Fₙ₊₁/Fₙ", a: fibRatio, L: (1 + Math.sqrt(5)) / 2, Lname: "φ = (1 + √5)/2", ymin: 0.9, ymax: 2.1, note: "The ratios alternate above and below the golden ratio, closing in on it." },
  osc: { name: "(−1)ⁿ (1 + 1/n)", a: (n) => (n % 2 ? -1 : 1) * (1 + 1 / n), L: null, Lname: "none", ymin: -2.2, ymax: 2.2, note: "The even terms approach 1 and the odd terms approach −1. No single band of width less than 2 can hold all the late terms, so the sequence diverges." },
};
const EPS = [0.5, 0.2, 0.1, 0.05, 0.02, 0.01, 0.001];
const NMAX = 60;

/** The ε–N definition of the limit of a sequence: a band of half-width ε around L, and the first N after which every term stays inside it. */
export function SequenceLimit() {
  const [key, setKey] = useState<Key>("alt");
  const [ei, setEi] = useState(2);
  const S = SEQS[key];
  const eps = EPS[ei];
  const terms = Array.from({ length: 4000 }, (_, i) => S.a(i + 1));
  let N: number | null = null;
  if (S.L !== null) {
    let last = 0;
    for (let i = 0; i < terms.length; i++) if (Math.abs(terms[i] - S.L) >= eps) last = i + 1;
    N = last < terms.length ? last + 1 : null;
  }
  return (
    <Viz label="the limit of a sequence">
      <Controls>
        <Choice label="Sequence" value={key} onChange={setKey} options={(Object.keys(SEQS) as Key[]).map((k) => ({ value: k, label: SEQS[k].name }))} />
        <Stepper label="ε" value={ei} min={0} max={EPS.length - 1} onChange={setEi} format={(i) => String(EPS[i])} />
      </Controls>
      <p className="mono-line">
        limit {S.Lname} ·{" "}
        <span className="hot">
          {S.L === null ? "no limit: no N works" : N === null ? `N is beyond 4000 for ε = ${eps}` : `every term from n = ${N} on lies within ${eps} of ${S.Lname}`}
        </span>
      </p>
      <Plot xmin={0} xmax={NMAX + 1} ymin={S.ymin} ymax={S.ymax} width={520} height={290} label={`The first ${NMAX} terms of ${S.name}, with a band of half-width ${eps} around the limit.`}>
        {(s) => (
          <>
            {S.L !== null ? (
              <>
                <rect x={s.x(0)} y={s.y(S.L + eps)} width={s.x(NMAX + 1) - s.x(0)} height={Math.max(1, s.y(S.L - eps) - s.y(S.L + eps))} fill="var(--success)" opacity={0.18} />
                <line x1={s.x(0)} x2={s.x(NMAX + 1)} y1={s.y(S.L)} y2={s.y(S.L)} stroke="var(--success)" strokeWidth={1.2} />
              </>
            ) : null}
            {N !== null && N <= NMAX ? <line x1={s.x(N)} x2={s.x(N)} y1={s.y(S.ymin)} y2={s.y(S.ymax)} stroke="var(--error)" strokeDasharray="4 3" /> : null}
            {terms.slice(0, NMAX).map((v, i) => {
              const inside = S.L !== null && Math.abs(v - S.L) < eps;
              const y = Math.max(S.ymin, Math.min(S.ymax, v));
              return <circle key={i} cx={s.x(i + 1)} cy={s.y(y)} r={3} fill={inside ? "var(--link)" : "var(--error)"} />;
            })}
          </>
        )}
      </Plot>
      <Readout>
        {`aₙ → L means: for every ε > 0 there is an N such that |aₙ − L| < ε for all n ≥ N. The green band is the set of numbers within ε of the limit, terms inside it are blue and terms outside are red, and the dashed line marks N. Shrink ε: N moves right, but for a convergent sequence some N always exists. ${S.note}`}
      </Readout>
    </Viz>
  );
}
