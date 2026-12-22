"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { type Perm, compose, cycleString, cyclesOf, inverse } from "./groups";
import { Act, r1, tap } from "./gparts";

const SIGMA: Record<string, { p: Perm; type: number[] }> = {
  "3+2": { p: [1, 2, 0, 4, 3, 5], type: [3, 2, 1] },
  "2+2": { p: [1, 0, 3, 2, 4, 5], type: [2, 2, 1, 1] },
  "3+3": { p: [1, 2, 0, 4, 5, 3], type: [3, 3] },
  "4": { p: [1, 2, 3, 0, 4, 5], type: [4, 1, 1] },
  "6": { p: [1, 2, 3, 4, 5, 0], type: [6] },
};
const fact = (n: number): number => (n < 2 ? 1 : n * fact(n - 1));

/** Dummit and Foote 4.3, Proposition 10: τστ⁻¹ is σ with every label a replaced by τ(a). */
export function RelabelCycles() {
  const [type, setType] = useState("3+2");
  const [tau, setTau] = useState<Perm>([3, 1, 2, 0, 5, 4]);
  const [held, setHeld] = useState<number | null>(null);
  const { p: sigma, type: parts } = SIGMA[type];
  const result = compose(compose(tau, sigma), inverse(tau));
  const cs = cyclesOf(sigma);
  const touch = (i: number) => {
    if (held === null) return setHeld(i);
    if (held !== i) {
      const t = [...tau];
      [t[held], t[i]] = [t[i], t[held]];
      setTau(t);
    }
    setHeld(null);
  };
  // Lay each cycle out on its own small circle.
  const total = cs.reduce((s, c) => s + (c.length > 1 ? 34 + c.length * 11 : 26), 0);
  const spots: [number, number][] = Array(6);
  const centres = cs.map((c, k) => cs.slice(0, k + 1).reduce((s, d, j) => s + (d.length > 1 ? 34 + d.length * 11 : 26) * (j === k ? 1 : 2), 0));
  cs.forEach((c, k) => {
    const R = c.length > 1 ? 12 + c.length * 10 : 0;
    c.forEach((i, j) => (spots[i] = [r1(centres[k] + R * Math.sin((2 * Math.PI * j) / c.length)), r1(90 - R * Math.cos((2 * Math.PI * j) / c.length))]));
  });
  const picture = (label: (i: number) => number, live: boolean) => (
    <svg viewBox={`0 0 ${2 * total} 180`} width={Math.min(2 * total, 330)} height={(180 * Math.min(2 * total, 330)) / (2 * total)} role="group" aria-label={live ? "The cycles of tau sigma tau inverse; tap two labels to swap them" : "The cycles of sigma"}>
      {sigma.map((j, i) => {
        if (i === j) return null;
        const [a, b] = [spots[i], spots[j]];
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const [ux, uy] = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
        return <path key={i} d={`M ${r1(a[0] + ux * 14)} ${r1(a[1] + uy * 14)} Q ${r1((a[0] + b[0]) / 2 + uy * 9)} ${r1((a[1] + b[1]) / 2 - ux * 9)} ${r1(b[0] - ux * 17)} ${r1(b[1] - uy * 17)}`} fill="none" stroke="currentColor" strokeWidth={1.6} markerEnd="url(#relabel-head)" />;
      })}
      {spots.map(([x, y], i) => (
        <g key={i} {...(live ? tap(`Label ${label(i) + 1}`, () => touch(i), held === i) : {})}>
          <circle cx={x} cy={y} r={13} fill={held === i && live ? "var(--link)" : "var(--canvas)"} stroke={live && label(i) !== i ? "var(--link)" : "currentColor"} strokeWidth={live && label(i) !== i ? 2.2 : 1} />
          <text x={x} y={y + 5} textAnchor="middle" fontSize={14} fill={held === i && live ? "var(--canvas)" : "currentColor"}>
            {label(i) + 1}
          </text>
        </g>
      ))}
    </svg>
  );
  const mult = new Map<number, number>();
  parts.forEach((m) => mult.set(m, (mult.get(m) ?? 0) + 1));
  const cent = [...mult].reduce((s, [m, k]) => s * fact(k) * m ** k, 1);
  return (
    <Viz label="conjugation only changes the labels">
      <Controls>
        <Choice label="Cycle type of σ in S₆" value={type} onChange={(v) => {
          setType(v);
          setHeld(null);
        }} options={Object.keys(SIGMA).map((value) => ({ value, label: value.replace("+", " + ") }))} />
        <Act onClick={() => setTau([0, 1, 2, 3, 4, 5])}>Let τ = 1</Act>
      </Controls>
      <svg width={0} height={0} style={{ position: "absolute" }} aria-hidden="true">
        <defs>
          <marker id="relabel-head" viewBox="0 0 8 8" refX={6} refY={4} markerWidth={6} markerHeight={6} orient="auto">
            <path d="M 0 0 L 8 4 L 0 8 z" fill="currentColor" />
          </marker>
        </defs>
      </svg>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 16 }}>
        <div className="gp-row">
          <p className="gp-label">σ</p>
          {picture((i) => i, false)}
        </div>
        <div className="gp-row">
          <p className="gp-label">τστ⁻¹: tap two labels to swap them</p>
          {picture((i) => tau[i], true)}
        </div>
      </div>
      <Readout>
        σ = {cycleString(sigma)} and τ = {cycleString(tau)}. Replace each a by τ(a): τστ⁻¹ = {cycleString(result)}. The arrows never change, so the cycle type never does. {result.join() === sigma.join() ? "This τ gives σ back: it commutes with σ. " : ""}Of the 720 choices of τ, {[...mult].map(([m, k]) => `${k > 1 ? `${k}! · ` : ""}${m}${k > 1 ? (k === 2 ? "²" : "³") : ""}`).join(" · ")} = {cent} give σ back, so the class has 720/{cent} = {720 / cent} elements.
      </Readout>
    </Viz>
  );
}
