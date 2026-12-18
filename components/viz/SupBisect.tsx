"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

type Key = "root2" | "recip" | "sum";
const SETS: Record<Key, { name: string; inA: (x: number) => boolean; sup: number; supName: string; lo: number; hi: number; pts: number[] }> = {
  root2: { name: "{x : x² < 2}", inA: (x) => x * x < 2, sup: Math.SQRT2, supName: "√2", lo: 1, hi: 2, pts: [] },
  recip: { name: "{1 − 1/n : n in N}", inA: (x) => x < 1, sup: 1, supName: "1", lo: 0, hi: 2, pts: Array.from({ length: 30 }, (_, i) => 1 - 1 / (i + 1)) },
  sum: { name: "{1 + 1/2 + … + 1/2ⁿ}", inA: (x) => x < 2, sup: 2, supName: "2", lo: 1, hi: 3, pts: Array.from({ length: 20 }, (_, i) => 2 - 1 / 2 ** i) },
};

/** Trapping a least upper bound by bisection: keep a member below and an upper bound above. */
export function SupBisect() {
  const [key, setKey] = useState<Key>("root2");
  const [n, setN] = useState(0);
  const S = SETS[key];
  let lo = S.lo;
  let hi = S.hi;
  for (let i = 0; i < n; i++) {
    const m = (lo + hi) / 2;
    // m is an upper bound exactly when it is not below some member, i.e. when m ≥ every member.
    if (S.inA(m)) lo = m;
    else hi = m;
  }
  const W = 460;
  const X = (v: number) => 20 + ((v - S.lo + 0.2) / (S.hi - S.lo + 0.4)) * (W - 40);
  return (
    <Viz label="closing in on a supremum">
      <Controls>
        <Choice label="Set" value={key} onChange={(k) => { setKey(k); setN(0); }} options={(Object.keys(SETS) as Key[]).map((k) => ({ value: k, label: SETS[k].name }))} />
      </Controls>
      <Controls>
        <Stepper label="Halvings" value={n} min={0} max={30} onChange={setN} />
      </Controls>
      <svg viewBox={`0 0 ${W} 90`} role="img" aria-label={`The set ${S.name}; the supremum lies in [${fmt(lo, 6)}, ${fmt(hi, 6)}].`} style={{ width: "100%", maxWidth: W }}>
        <line x1={X(S.lo - 0.2)} x2={X(S.hi + 0.2)} y1={50} y2={50} stroke="currentColor" opacity={0.4} />
        {key === "root2" ? <line x1={X(S.lo - 0.2)} x2={X(S.sup)} y1={50} y2={50} stroke="currentColor" strokeWidth={4} opacity={0.5} /> : null}
        {S.pts.map((p, i) => (
          <circle key={i} cx={X(p)} cy={50} r={2.5} fill="currentColor" />
        ))}
        <rect x={X(lo)} y={36} width={Math.max(1.5, X(hi) - X(lo))} height={28} fill="var(--link)" opacity={0.25} />
        <line x1={X(S.sup)} x2={X(S.sup)} y1={28} y2={72} stroke="var(--success)" strokeDasharray="3 3" />
        <text x={X(S.sup)} y={22} fontSize={11} textAnchor="middle" fill="currentColor">
          {S.supName}
        </text>
      </svg>
      <p className="mono-line">
        below some member: {fmt(lo, 8)} · upper bound: {fmt(hi, 8)} · gap: {(hi - lo).toExponential(2)}
      </p>
      <Readout>
        {n === 0
          ? "The left end is not an upper bound (some member is bigger); the right end is. Halve the interval and keep the half with the same property."
          : `After ${n} halvings the least upper bound is trapped in an interval of length ${(hi - lo).toExponential(2)}. The nested intervals shrink to one point, and the least upper bound property is what guarantees that point is a real number. In the rationals, the first set would have no least upper bound at all.`}
      </Readout>
    </Viz>
  );
}
