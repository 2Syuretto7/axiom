"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

// Distance from y to the nearest integer: a sawtooth of height 1/2 and period 1.
const saw = (y: number) => Math.abs(y - Math.round(y));
const partial = (n: number, x: number) => {
  let s = 0;
  for (let k = 0; k < n; k++) s += saw(Math.pow(10, k) * x) / Math.pow(10, k);
  return s;
};

/** Van der Waerden's function Σ s(10ᵏx)/10ᵏ: the M-test makes it a uniform limit of continuous functions, hence continuous, yet it has a derivative nowhere. */
export function SawtoothSum() {
  const [n, setN] = useState(2);
  const [zoom, setZoom] = useState(0);
  const c = 0.31;
  const w = 0.5 / Math.pow(4, zoom);
  const a = c - w;
  const b = c + w;
  const N = 1200;
  const pts = Array.from({ length: N + 1 }, (_, i) => a + ((b - a) * i) / N);
  const vals = pts.map((x) => partial(n, x));
  const lo = Math.min(...vals);
  const hi = Math.max(...vals);
  const pad = (hi - lo) * 0.1 + 1e-9;
  const tail = (5 / 9) / Math.pow(10, n);
  return (
    <Viz label="A continuous function differentiable nowhere">
      <Controls>
        <Stepper label="terms" value={n} min={1} max={5} onChange={setN} />
        <Stepper label="zoom" value={zoom} min={0} max={4} onChange={setZoom} format={(z) => `×${Math.pow(4, z)}`} />
      </Controls>
      <Plot xmin={a} xmax={b} ymin={lo - pad} ymax={hi + pad} width={480} height={260} label={`The sum of the first ${n} sawtooth terms on [${fmt(a, 4)}, ${fmt(b, 4)}].`}>
        {(s) => <path d={pts.map((x, i) => `${i ? "L" : "M"} ${s.x(x).toFixed(2)} ${s.y(vals[i]).toFixed(2)}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={1.5} />}
      </Plot>
      <p className="mono-line">
        terms left out add up to at most Σ_(k ≥ {n}) (1/2)/10ᵏ = {tail.toExponential(2)}, uniformly in x
      </p>
      <Readout>
        {`Each term s(10ᵏx)/10ᵏ is continuous with |term| ≤ 1/(2·10ᵏ), so by the Weierstrass M-test the partial sums converge uniformly and the limit is continuous. But each new term adds corners ten times closer together, with slopes ±1, and zooming in never straightens the graph: the limit has no tangent line anywhere.`}
      </Readout>
    </Viz>
  );
}
