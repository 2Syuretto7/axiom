"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "rat" | "atan" | "exp";
const F: Record<Key, { name: string; f: (x: number) => number; c: (k: number) => number; R: number; note: string }> = {
  rat: { name: "1/(1 + x²)", f: (x) => 1 / (1 + x * x), c: (k) => (k % 2 ? 0 : k % 4 === 0 ? 1 : -1), R: 1, note: "The function is smooth on the whole line, yet the series 1 − x² + x⁴ − ⋯ diverges for |x| ≥ 1. The obstruction is invisible on the real line: 1 + x² = 0 at x = ±i, at distance 1 from 0 in the complex plane (Unit 17)." },
  atan: { name: "arctan x", f: Math.atan, c: (k) => (k % 2 ? (k % 4 === 1 ? 1 : -1) / k : 0), R: 1, note: "Integrating 1/(1 + x²) term by term keeps the radius 1. At x = ±1 the series still converges (by Leibniz), and Abel's theorem gives π/4 = 1 − 1/3 + 1/5 − ⋯." },
  exp: { name: "eˣ", f: Math.exp, c: (k) => { let r = 1; for (let i = 2; i <= k; i++) r /= i; return r; }, R: Infinity, note: "The radius is infinite: the ratio test gives |x|/(n + 1) → 0 for every x, and the partial sums eventually hug the graph on any bounded interval." },
};

/** Partial sums of a power series converge inside the radius of convergence and run away outside it. */
export function RadiusWall() {
  const [key, setKey] = useState<Key>("rat");
  const [n, setN] = useState(8);
  const { name, f, c, R, note } = F[key];
  const P = (x: number) => {
    let s = 0;
    for (let k = n; k >= 0; k--) s = s * x + c(k);
    return s;
  };
  const x0 = 1.2;
  const ymin = key === "exp" ? -1 : -1.6;
  const ymax = key === "exp" ? 8 : 1.6;
  return (
    <Viz label="The radius of convergence">
      <Controls>
        <Choice label="f" value={key} onChange={setKey} options={(Object.keys(F) as Key[]).map((k) => ({ value: k, label: F[k].name }))} />
        <Stepper label="degree" value={n} min={1} max={40} onChange={setN} />
      </Controls>
      <Plot xmin={-2.2} xmax={2.2} ymin={ymin} ymax={ymax} width={480} height={260} label={`The graph of ${name} and its Taylor polynomial of degree ${n}${Number.isFinite(R) ? ", with the radius of convergence 1 marked" : ""}.`}>
        {(s) => (
          <>
            {Number.isFinite(R) && (
              <>
                <rect x={s.x(-R)} y={s.y(ymax)} width={s.x(R) - s.x(-R)} height={s.y(ymin) - s.y(ymax)} fill="var(--success)" opacity={0.1} />
                <line x1={s.x(R)} x2={s.x(R)} y1={s.y(ymin)} y2={s.y(ymax)} stroke="var(--success)" strokeDasharray="4 3" />
                <line x1={s.x(-R)} x2={s.x(-R)} y1={s.y(ymin)} y2={s.y(ymax)} stroke="var(--success)" strokeDasharray="4 3" />
              </>
            )}
            <path d={curve(f, -2.2, 2.2, s, 300)} fill="none" stroke="currentColor" strokeWidth={2} />
            <path d={curve(P, -2.2, 2.2, s, 600, 50)} fill="none" stroke="var(--link)" strokeWidth={2} />
          </>
        )}
      </Plot>
      <p className="mono-line">
        at x = 0.5: P = {fmt(P(0.5), 6)}, f = {fmt(f(0.5), 6)} · at x = {x0}: P = {Math.abs(P(x0)) > 1e4 ? P(x0).toExponential(2) : fmt(P(x0), 4)}, f = {fmt(f(x0), 4)}
      </p>
      <Readout>{note}</Readout>
    </Viz>
  );
}
