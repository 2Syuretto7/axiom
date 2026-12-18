"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "pow" | "bump" | "wiggle";
const S: Record<Key, { name: string; fn: (n: number, x: number) => number; f: (x: number) => number; sup: (n: number) => number; uniform: boolean; lo: number; hi: number }> = {
  pow: { name: "xⁿ on [0, 1]", fn: (n, x) => Math.pow(x, n), f: (x) => (x < 1 ? 0 : 1), sup: () => 1, uniform: false, lo: -0.2, hi: 1.2 },
  bump: { name: "nx e^(−nx) on [0, 3]", fn: (n, x) => n * x * Math.exp(-n * x), f: () => 0, sup: () => Math.exp(-1), uniform: false, lo: -0.2, hi: 1.2 },
  wiggle: { name: "sin(nx)/n on [0, 3]", fn: (n, x) => Math.sin(n * x) / n, f: () => 0, sup: (n) => 1 / n, uniform: true, lo: -1.2, hi: 1.2 },
};
const EPS = 0.1;

/** Uniform convergence: from some n on, the whole graph of fₙ lies inside the ε-tube around the limit f. Pointwise convergence alone does not force this. */
export function UniformTube() {
  const [key, setKey] = useState<Key>("pow");
  const [n, setN] = useState(5);
  const { name, fn, f, sup, uniform, lo, hi } = S[key];
  const xmax = key === "pow" ? 1 : 3;
  const sn = sup(n);
  const xs = Array.from({ length: 301 }, (_, i) => (xmax * i) / 300);
  const tube = (s: { x: (v: number) => number; y: (v: number) => number }) =>
    `M ${xs.map((x) => `${s.x(x).toFixed(2)} ${s.y(f(x) + EPS).toFixed(2)}`).join(" L ")} L ${[...xs].reverse().map((x) => `${s.x(x).toFixed(2)} ${s.y(f(x) - EPS).toFixed(2)}`).join(" L ")} Z`;
  return (
    <Viz label="Pointwise versus uniform convergence">
      <Controls>
        <Choice label="fₙ" value={key} onChange={setKey} options={(Object.keys(S) as Key[]).map((k) => ({ value: k, label: S[k].name }))} />
        <Stepper label="n" value={n} min={1} max={60} onChange={setN} />
      </Controls>
      <Plot xmin={-0.05 * xmax} xmax={1.05 * xmax} ymin={lo} ymax={hi} width={480} height={260} label={`The graph of fₙ for ${name} with n = ${n}, the pointwise limit f, and the tube of width ${EPS} around f.`}>
        {(s) => (
          <>
            <path d={tube(s)} fill="var(--success)" opacity={0.18} />
            <path d={curve(f, 0, xmax, s, 400, 1e4, 0.5)} fill="none" stroke="var(--success)" strokeWidth={2} />
            <path d={curve((x) => fn(n, x), 0, xmax, s, 600)} fill="none" stroke="var(--link)" strokeWidth={2} />
          </>
        )}
      </Plot>
      <p className="mono-line">
        sup |fₙ − f| = {fmt(sn, 4)} · inside the tube (ε = {EPS})? {sn < EPS ? "yes" : "no"}
      </p>
      <Readout>
        {uniform
          ? `|sin(nx)/n| ≤ 1/n everywhere, so once n > ${1 / EPS} the whole graph lies in the tube: the convergence is uniform.`
          : key === "pow"
            ? "For each x < 1, xⁿ → 0, and at x = 1 it stays 1. But near x = 1 the graph always climbs out of the tube: sup |xⁿ − f| = 1 for every n. The convergence is pointwise, not uniform, and the limit is discontinuous although every xⁿ is continuous."
            : "For each fixed x, nx e^(−nx) → 0. But the bump of height 1/e just moves towards 0 as n grows, so sup |fₙ − 0| = 1/e never shrinks: pointwise but not uniform."}
      </Readout>
    </Viz>
  );
}
