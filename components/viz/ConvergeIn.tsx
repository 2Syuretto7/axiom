"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

const SEQS = {
  right: { label: "1/n", f: (n: number) => 1 / n },
  left: { label: "−1/n", f: (n: number) => -1 / n },
  both: { label: "(−1)ⁿ/n", f: (n: number) => (n % 2 ? -1 : 1) / n },
  far: { label: "n", f: (n: number) => n },
} as const;
type SeqName = keyof typeof SEQS;
const LINES = { usual: "usual", lower: "lower limit", upper: "upper limit", k: "K-topology", finite: "finite complement", countable: "countable complement", rays: "rays (−∞, a)" } as const;
type LineName = keyof typeof LINES;
/** A sequence, a topology on the line and a candidate for the limit. */
export function ConvergeIn() {
  const [q, setQ] = useState<SeqName>("right");
  const [t, setT] = useState<LineName>("finite");
  const [x, setX] = useState(0);
  const f = SEQS[q].f;
  const tooth = (v: number) => v > 0 && Math.abs(1 / v - Math.round(1 / v)) < 1e-9;
  const near: Record<LineName, { test: (v: number) => boolean; say: string }> = {
    usual: { test: (v) => Math.abs(v - x) < 0.24, say: "an interval round x" },
    lower: { test: (v) => v >= x && v < x + 0.24, say: "an interval that begins at x" },
    upper: { test: (v) => v <= x && v > x - 0.24, say: "an interval that ends at x" },
    k: { test: (v) => Math.abs(v - x) < 0.24 && (Math.abs(v - x) < 1e-9 || !tooth(v)), say: "an interval round x from which the numbers 1/n (other than x) are removed" },
    finite: { test: (v) => Math.abs(v - x) < 1e-9 || !Array.from({ length: 6 }, (_, i) => f(i + 1)).some((u) => Math.abs(u - v) < 1e-9), say: "the whole line without finitely many points, here the first six terms" },
    countable: { test: (v) => Math.abs(v - x) < 1e-9, say: "the whole line without all the terms of the sequence (except x)" },
    rays: { test: (v) => v < (x < 0 ? x / 2 : x + 0.24), say: "a ray that ends a little to the right of x" },
  };
  const out = Array.from({ length: 400 }, (_, i) => i + 1).filter((n) => !near[t].test(f(n)));
  const never = out.some((n) => n > 390);
  const s = (v: number) => 270 + v * 170;
  const y = (n: number) => 28 + 118 * (1 - 1 / Math.sqrt(n));
  return (
    <Viz label="does it converge to x?">
      <Controls>
        <Choice label="sequence" options={(Object.keys(SEQS) as SeqName[]).map((v) => ({ value: v, label: SEQS[v].label }))} value={q} onChange={setQ} />
        <Choice label="topology" options={(Object.keys(LINES) as LineName[]).map((v) => ({ value: v, label: LINES[v] }))} value={t} onChange={setT} />
        <Stepper label="x" value={x} min={-1.25} max={1.25} step={0.25} onChange={setX} format={(n) => fmt(n, 2)} />
      </Controls>
      <svg viewBox="0 0 540 190" role="img" aria-label="Terms of the sequence, green inside the neighbourhood of x and red outside" style={{ width: "100%", maxWidth: 560 }}>
        <line x1={20} x2={520} y1={160} y2={160} stroke="currentColor" opacity={0.4} />
        {[-1, 0, 1].map((n) => <text key={n} x={s(n)} y={182} fontSize={12} textAnchor="middle" fill="currentColor">{n < 0 ? "−1" : n}</text>)}
        <line x1={s(x)} x2={s(x)} y1={14} y2={166} stroke="var(--link)" strokeWidth={2} />
        {Array.from({ length: 120 }, (_, i) => i + 1).map((n) => {
          const v = f(n);
          if (Math.abs(v) > 1.45) return null;
          const good = near[t].test(v);
          return <circle key={n} cx={s(v)} cy={y(n)} r={3} fill={good ? "var(--success)" : "var(--error)"} />;
        })}
        <text x={20} y={20} fontSize={12} fill="currentColor" opacity={0.7}>first terms at the top</text>
      </svg>
      <Readout>Neighbourhood used: {near[t].say}. {never ? `Infinitely many terms stay outside (red). So the sequence does not converge to ${fmt(x, 2)} in this topology.` : `Only ${out.length} term${out.length === 1 ? "" : "s"} stay${out.length === 1 ? "s" : ""} outside, and the same happens for every other neighbourhood of this kind. So the sequence converges to ${fmt(x, 2)}.`}</Readout>
    </Viz>
  );
}
