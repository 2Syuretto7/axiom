"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { curve, fmt, Plot } from "./plot";

/** Partial sums of the theta series against partial products of Jacobi's triple product. */
export function TripleProduct() {
  const [t, setT] = useState(0.2);
  const [n, setN] = useState(1);
  const [m, setM] = useState(1);
  const q = Math.exp(-Math.PI * t);
  const sum = (x: number, terms: number) => { let v = 1; for (let k = 1; k <= terms; k++) v += 2 * q ** (k * k) * Math.cos(2 * Math.PI * k * x); return v; };
  const product = (x: number) => { let v = 1; for (let k = 1; k <= m; k++) v *= (1 - q ** (2 * k)) * (1 + 2 * q ** (2 * k - 1) * Math.cos(2 * Math.PI * x) + q ** (4 * k - 2)); return v; };
  const xs = Array.from({ length: 101 }, (_, j) => j / 100);
  const off = (f: (x: number) => number) => Math.max(...xs.map((x) => Math.abs(f(x) - sum(x, 40))));
  const say = (v: number) => (v < 5e-7 ? "less than 0.000001" : fmt(v, 6));
  const top = Math.max(1.5, 1.35 / Math.sqrt(t));
  return (
    <Viz label="a sum and a product">
      <Controls>
        <Stepper label="t" value={t} min={0.05} max={1} step={0.05} onChange={setT} format={(v) => fmt(v, 2)} />
        <Stepper label="terms on each side" value={n} min={0} max={8} onChange={setN} />
        <Stepper label="triple factors" value={m} min={0} max={12} onChange={setM} />
      </Controls>
      <Plot xmin={-1} xmax={1} ymin={-0.35 * top} ymax={top} label="Theta function with a partial sum and a partial product">
        {(s) => (
          <>
            <path d={curve((x) => sum(x, 40), -1, 1, s, 400)} fill="none" stroke="currentColor" strokeWidth={6} opacity={0.2} />
            <path d={curve((x) => sum(x, n), -1, 1, s, 400)} fill="none" stroke="currentColor" strokeWidth={2} className="tone-a" />
            <path d={curve(product, -1, 1, s, 400)} fill="none" stroke="currentColor" strokeWidth={2} strokeDasharray="6 4" className="tone-c" />
          </>
        )}
      </Plot>
      <Readout>q = e^(−πt) = {fmt(q, 4)}. Broad grey: Θ(x|it). Blue: the sum from −{n} to {n}, wrong by at most {say(off((x) => sum(x, n)))}. Red, dashed: {m} triple {m === 1 ? "factor" : "factors"}, wrong by at most {say(off(product))}. The top is close to 1/√t = {fmt(1 / Math.sqrt(t), 3)}.</Readout>
    </Viz>
  );
}
