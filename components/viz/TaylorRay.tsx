"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Key = "expsin" | "log" | "cos";

// Each function with its Taylor polynomial at 0 up to degree 3, written as terms of each degree.
const EX: Record<Key, { name: string; f: (x: number, y: number) => number; terms: ((x: number, y: number) => number)[] }> = {
  expsin: {
    name: "eˣ sin y",
    f: (x, y) => Math.exp(x) * Math.sin(y),
    terms: [() => 0, (_x, y) => y, (x, y) => x * y, (x, y) => (x * x * y) / 2 - (y * y * y) / 6],
  },
  log: {
    name: "log(1 + x + 2y)",
    f: (x, y) => Math.log(1 + x + 2 * y),
    terms: [() => 0, (x, y) => x + 2 * y, (x, y) => -((x + 2 * y) ** 2) / 2, (x, y) => (x + 2 * y) ** 3 / 3],
  },
  cos: {
    name: "cos(x + y²)",
    f: (x, y) => Math.cos(x + y * y),
    terms: [() => 1, () => 0, (x) => -(x * x) / 2, (x, y) => -x * y * y],
  },
};

/** Hubbard sections 3.3 and 3.4: the Taylor polynomial of degree k of f at 0, compared with f along the ray t ↦ t(cos α, sin α). The error at t is of order tᵏ⁺¹. */
export function TaylorRay() {
  const [key, setKey] = useState<Key>("expsin");
  const [k, setK] = useState(2);
  const [ang, setAng] = useState(60);
  const ex = EX[key];
  const a = (ang * Math.PI) / 180;
  const u = [Math.cos(a), Math.sin(a)];
  const F = (t: number) => ex.f(t * u[0], t * u[1]);
  const P = (t: number) => ex.terms.slice(0, k + 1).reduce((s, term) => s + term(t * u[0], t * u[1]), 0);
  const T = 0.45;
  const ts = Array.from({ length: 121 }, (_, i) => -T + (2 * T * i) / 120);
  const vals = ts.flatMap((t) => [F(t), P(t)]).filter((v) => Number.isFinite(v));
  const lo = Math.min(...vals);
  const hi = Math.max(...vals);
  const pad = 0.1 * (hi - lo + 0.2);
  const err = (t: number) => Math.abs(F(t) - P(t));
  const pts = (g: (t: number) => number, s: { x: (v: number) => number; y: (v: number) => number }) =>
    ts.map((t) => `${s.x(t)},${s.y(g(t))}`).join(" ");
  return (
    <Viz label="A Taylor polynomial along a ray">
      <Controls>
        <Choice label="Function" value={key} onChange={setKey} options={(Object.keys(EX) as Key[]).map((q) => ({ value: q, label: EX[q].name }))} />
        <Stepper label="degree k" value={k} min={0} max={3} onChange={setK} />
        <Stepper label="direction α (degrees)" value={ang} min={0} max={345} step={15} onChange={setAng} />
      </Controls>
      <Plot xmin={-T} xmax={T} ymin={lo - pad} ymax={hi + pad} width={460} height={280} label={`The function ${ex.name} (grey) and its Taylor polynomial of degree ${k} at 0 (blue), restricted to the line through 0 at angle ${ang} degrees.`}>
        {(s) => (
          <>
            <polyline points={pts(F, s)} fill="none" stroke="currentColor" strokeWidth={2.5} opacity={0.5} />
            <polyline points={pts(P, s)} fill="none" stroke="var(--link)" strokeWidth={1.6} />
          </>
        )}
      </Plot>
      <Readout>
        {`Along this ray, the error |f − P| is ${fmt(err(0.4), 6)} at t = 0.4 and ${fmt(err(0.2), 6)} at t = 0.2. Halving t divides the error by about ${fmt(err(0.4) / Math.max(err(0.2), 1e-15), 2)}; for an error of order t^${k + 1} the ratio is near 2^${k + 1} = ${2 ** (k + 1)}, unless the next term vanishes in this direction.`}
      </Readout>
    </Viz>
  );
}
