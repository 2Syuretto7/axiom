"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

type U = "N" | "Z" | "R";
type Seg = { a: number; b: number; openA: boolean; openB: boolean };

const isPrime = (n: number) => {
  if (!Number.isInteger(n) || n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
};

// Each statement P(x): its test, and its truth set among the real numbers as segments and points.
const STATEMENTS: { label: string; test: (x: number) => boolean; real: { segs: Seg[]; pts: number[] }; realText: string; N: string; Z: string }[] = [
  { label: "x² < 9", test: (x) => x * x < 9, real: { segs: [{ a: -3, b: 3, openA: true, openB: true }], pts: [] }, realText: "the numbers strictly between −3 and 3", N: "{0, 1, 2}", Z: "{−2, −1, 0, 1, 2}" },
  { label: "13 − 2x > 1", test: (x) => 13 - 2 * x > 1, real: { segs: [{ a: -Infinity, b: 6, openA: true, openB: true }], pts: [] }, realText: "every number below 6", N: "{0, 1, 2, 3, 4, 5}", Z: "{…, 3, 4, 5}" },
  { label: "x² − 4x + 3 = 0", test: (x) => x * x - 4 * x + 3 === 0, real: { segs: [], pts: [1, 3] }, realText: "{1, 3}", N: "{1, 3}", Z: "{1, 3}" },
  { label: "x is prime", test: isPrime, real: { segs: [], pts: [2, 3, 5, 7] }, realText: "{2, 3, 5, 7, 11, …}", N: "{2, 3, 5, 7, 11, …}", Z: "{2, 3, 5, 7, 11, …}" },
  { label: "x² ≥ 0", test: (x) => x * x >= 0, real: { segs: [{ a: -Infinity, b: Infinity, openA: true, openB: true }], pts: [] }, realText: "all of ℝ", N: "all of ℕ", Z: "all of ℤ" },
  { label: "x ≠ x", test: (x) => x !== x, real: { segs: [], pts: [] }, realText: "∅, the empty set", N: "∅, the empty set", Z: "∅, the empty set" },
];

const LO = -5;
const HI = 9;
const UNAME: Record<U, string> = { N: "ℕ", Z: "ℤ", R: "ℝ" };

/** The truth set {x ∈ U | P(x)}: pick a statement and a universe, then test a value y. */
export function TruthSet() {
  const [k, setK] = useState(0);
  const [u, setU] = useState<U>("Z");
  const [y, setY] = useState(2);
  const s = STATEMENTS[k];
  const inU = (x: number) => (u === "R" ? true : u === "Z" ? Number.isInteger(x) : Number.isInteger(x) && x >= 0);
  const ints = Array.from({ length: HI - LO + 1 }, (_, i) => LO + i);
  const members = ints.filter((x) => inU(x) && s.test(x));
  const W = 420;
  const X = (x: number) => 20 + ((x - LO) / (HI - LO)) * (W - 40);
  const clampX = (x: number) => X(Math.max(LO - 0.4, Math.min(HI + 0.4, x)));

  const yIn = inU(y) && s.test(y);
  const roster = u === "R" ? s.realText : s[u];

  return (
    <Viz>
      <div className="formula-keys" role="group" aria-label="Statement P(x)">
        {STATEMENTS.map((st, i) => (
          <button key={st.label} type="button" className="viz-button" aria-pressed={i === k} onClick={() => setK(i)}>
            {st.label}
          </button>
        ))}
      </div>
      <Controls>
        <Choice<U> label="Universe" value={u} onChange={setU} options={(["N", "Z", "R"] as U[]).map((v) => ({ value: v, label: `x ∈ ${UNAME[v]}` }))} />
        <Stepper label="y" value={y} min={LO} max={HI} onChange={setY} />
      </Controls>
      <svg viewBox={`0 0 ${W} 70`} role="img" aria-label={`Number line from ${LO} to ${HI}. The truth set is ${roster}.`} style={{ width: "100%", maxWidth: W }}>
        <line x1={10} y1={35} x2={W - 10} y2={35} stroke="currentColor" opacity={0.4} />
        {ints.map((x) => (
          <g key={x}>
            <line x1={X(x)} y1={31} x2={X(x)} y2={39} stroke="currentColor" opacity={0.4} />
            <text x={X(x)} y={60} fontSize={11} textAnchor="middle" fill="currentColor" opacity={0.6}>
              {x}
            </text>
          </g>
        ))}
        {u === "R"
          ? s.real.segs.map((g, i) => (
              <g key={i}>
                <line x1={clampX(g.a)} y1={35} x2={clampX(g.b)} y2={35} stroke="var(--link)" strokeWidth={5} />
                {Number.isFinite(g.a) ? <circle cx={X(g.a)} cy={35} r={5} fill={g.openA ? "var(--bg-raised)" : "var(--link)"} stroke="var(--link)" strokeWidth={2} /> : null}
                {Number.isFinite(g.b) ? <circle cx={X(g.b)} cy={35} r={5} fill={g.openB ? "var(--bg-raised)" : "var(--link)"} stroke="var(--link)" strokeWidth={2} /> : null}
              </g>
            ))
          : null}
        {(u === "R" ? s.real.pts : members).map((x) => (
          <circle key={`p${x}`} cx={X(x)} cy={35} r={5} fill="var(--link)" />
        ))}
        <path d={`M${X(y)} 12 l-6 -8 h12 z`} fill={yIn ? "var(--link)" : "var(--error)"} />
      </svg>
      <p className="mono-line">
        {`{x ∈ ${UNAME[u]} | ${s.label}} = `}
        <span className="hot">{roster}</span>
      </p>
      <Readout>
        {`y = ${y}: ${y} ∈ ${UNAME[u]} is ${inU(y) ? "true" : "false"}, and ${s.label.replaceAll("x", `(${y})`)} is ${s.test(y) ? "true" : "false"}. So y ${yIn ? "∈" : "∉"} the truth set.`}
      </Readout>
    </Viz>
  );
}
