"use client";

import { useState } from "react";
import { signed } from "./quadratic";
import { r1, Pick } from "./gparts";
import { Controls, Readout, Stepper, Viz } from "./parts";

const C: Record<string, { label: string; at: (x: number, y: number) => number }> = {
  par: { label: "y − x²", at: (x, y) => y - x * x },
  hyp: { label: "xy − 1", at: (x, y) => x * y - 1 },
  line: { label: "y − x", at: (x, y) => y - x },
  axis: { label: "x", at: (x) => x },
  circle: { label: "x² + y² − 4", at: (x, y) => x * x + y * y - 4 },
  none: { label: "x² + 1", at: (x) => x * x + 1 },
};
const S = 50;
/** Zero set of f as short segments, found by linear interpolation on a fine grid of triangles. */
function trace(f: (x: number, y: number) => number): string {
  const h = 0.1;
  let d = "";
  for (let i = -35; i < 35; i++)
    for (let j = -35; j < 35; j++) {
      const [x, y] = [i * h + 0.0123, j * h + 0.0071];
      const P: [number, number, number][] = [[x, y], [x + h, y], [x + h, y + h], [x, y + h]].map(([a, b]) => [a, b, f(a, b)]);
      for (const T of [[P[0], P[1], P[2]], [P[0], P[2], P[3]]]) {
        const cut: string[] = [];
        for (let k = 0; k < 3; k++) {
          const [a, b] = [T[k], T[(k + 1) % 3]];
          if (a[2] > 0 === b[2] > 0) continue;
          const t = a[2] / (a[2] - b[2]);
          cut.push(`${r1(175 + S * (a[0] + t * (b[0] - a[0])))} ${r1(175 - S * (a[1] + t * (b[1] - a[1])))}`);
        }
        if (cut.length === 2) d += `M${cut[0]}L${cut[1]}`;
      }
    }
  return d;
}
const PATH: Record<string, string> = {};
const path = (k: string) => (PATH[k] ??= trace(C[k].at));

/** Artin 11.9: unions of varieties are products of ideals, and intersections are sums. */
export function VarietyDictionary() {
  const [f, setF] = useState("par");
  const [g, setG] = useState("hyp");
  const [a, setA] = useState(1);
  const [b, setB] = useState(1);
  const [u, v] = [C[f].at(a, b), C[g].at(a, b)];
  const near = (x: number) => Math.abs(x) < 1e-9;
  const num = (x: number) => signed(Math.round(x * 1000) / 1000);
  const opts = Object.entries(C).map(([value, c]) => ({ value, label: c.label }));
  return (
    <Viz label="ideals and the points where they vanish">
      <Controls>
        <Pick label="f" value={f} onChange={setF} options={opts} />
        <Pick label="g" value={g} onChange={setG} options={opts} />
      </Controls>
      <svg viewBox="0 0 350 350" width={350} height={350} role="img" aria-label={`The real points of ${C[f].label} = 0 and ${C[g].label} = 0`}>
        <path d="M0 175H350M175 0V350" stroke="currentColor" strokeOpacity={0.3} />
        <path d={path(f)} stroke="var(--link)" strokeWidth={3} strokeLinecap="round" fill="none" />
        <path d={path(g)} stroke="var(--success)" strokeWidth={3} strokeLinecap="round" fill="none" />
        <circle cx={r1(175 + S * a)} cy={r1(175 - S * b)} r={7} fill={near(u) || near(v) ? "var(--error)" : "var(--canvas)"} stroke="var(--error)" strokeWidth={2.5} />
      </svg>
      <Controls>
        <Stepper label="a₁" value={a} min={-3} max={3} step={0.5} onChange={setA} format={num} />
        <Stepper label="a₂" value={b} min={-3} max={3} step={0.5} onChange={setB} format={num} />
      </Controls>
      <Readout>
        At the point a = ({num(a)}, {num(b)}): f = {num(u)}, g = {num(v)}, fg = {num(u * v)}. {near(u) && near(v) ? "Both vanish, so a is in V(f) ∩ V(g) = V((f) + (g)): the maximal ideal of a contains both f and g." : near(u) || near(v) ? "One vanishes, so fg does, and a is in V(f) ∪ V(g) = V(fg). It is not in V(f, g), as the other is not 0 there." : "Neither vanishes, so fg does not either: a is outside V(fg)."} {f === "none" || g === "none" ? "x² + 1 has no real points at all, so it draws nothing. Over ℂ its variety is the two lines x = ±i: that is why the dictionary needs ℂ." : `The picture shows only the real points; ${(f === "par" && g === "hyp") || (f === "hyp" && g === "par") ? "over ℂ these curves meet at three points, x³ = 1." : "the theorems are about points over ℂ."}`}
      </Readout>
    </Viz>
  );
}
