"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type FKey = "smooth" | "step";
type AKey = "identity" | "square" | "jumpLeft" | "jumpRight" | "stairs";
const FS: Record<FKey, { name: string; f: (x: number) => number }> = {
  smooth: { name: "f(x) = 1 + x²", f: (x) => 1 + x * x },
  step: { name: "f = 1 on [0, ½], 2 after", f: (x) => (x > 0.5 ? 2 : 1) },
};
const AS: Record<AKey, { name: string; a: (x: number) => number }> = {
  identity: { name: "α(x) = x", a: (x) => x },
  square: { name: "α(x) = x²", a: (x) => x * x },
  jumpLeft: { name: "α = x, jump ½ arriving at x = ½", a: (x) => x + (x >= 0.5 ? 0.5 : 0) },
  jumpRight: { name: "α = x, jump ½ just after x = ½", a: (x) => x + (x > 0.5 ? 0.5 : 0) },
  stairs: { name: "α = ⌊4x⌋/4 (stairs)", a: (x) => Math.floor(4 * x + 1e-12) / 4 },
};

/** Rudin 6.1 to 6.6 and Apostol Definition 7.14 and Theorem 7.19: upper and lower Riemann–Stieltjes sums drawn against the integrator. Each subinterval [xᵢ₋₁, xᵢ] becomes a box of width Δαᵢ = α(xᵢ) − α(xᵢ₋₁), so the integral is an area measured along the α axis. */
export function StieltjesSums() {
  const [fk, setFk] = useState<FKey>("smooth");
  const [ak, setAk] = useState<AKey>("square");
  const [n, setN] = useState(8);
  const f = FS[fk].f;
  const a = AS[ak].a;
  const xs = Array.from({ length: n + 1 }, (_, i) => i / n);
  const boxes = xs.slice(1).map((x, i) => {
    const lo = xs[i];
    let M = -Infinity;
    let m = Infinity;
    for (let k = 0; k <= 60; k++) {
      const v = f(lo + ((x - lo) * k) / 60);
      M = Math.max(M, v);
      m = Math.min(m, v);
    }
    return { a0: a(lo), a1: a(x), M, m };
  });
  const U = boxes.reduce((s, b) => s + b.M * (b.a1 - b.a0), 0);
  const L = boxes.reduce((s, b) => s + b.m * (b.a1 - b.a0), 0);
  const amax = a(1);
  const path: string[] = [];
  for (let k = 0; k <= 400; k++) {
    const t = k / 400;
    path.push(`${t},${a(t)},${f(t)}`);
  }
  const bad = fk === "step" && ak === "jumpRight";
  return (
    <Viz label="upper and lower Riemann–Stieltjes sums">
      <Controls>
        <Choice label="Integrand" value={fk} onChange={setFk} options={(Object.keys(FS) as FKey[]).map((k) => ({ value: k, label: FS[k].name }))} />
        <Choice label="Integrator" value={ak} onChange={setAk} options={(Object.keys(AS) as AKey[]).map((k) => ({ value: k, label: AS[k].name }))} />
        <Stepper label="subintervals n" value={n} min={1} max={64} onChange={setN} />
      </Controls>
      <Plot xmin={-0.03} xmax={amax + 0.05} ymin={0} ymax={2.4} width={480} height={300} label={`Upper and lower sums for ${FS[fk].name} against ${AS[ak].name}, with ${n} equal subintervals of [0, 1]. The horizontal axis measures α.`}>
        {(s) => (
          <>
            {boxes.map((b, i) => (
              <g key={i}>
                <rect x={s.x(b.a0)} y={s.y(b.M)} width={Math.max(0, s.x(b.a1) - s.x(b.a0))} height={s.y(0) - s.y(b.M)} fill="var(--link)" opacity={0.18} stroke="var(--link)" strokeWidth={0.6} />
                <rect x={s.x(b.a0)} y={s.y(b.m)} width={Math.max(0, s.x(b.a1) - s.x(b.a0))} height={s.y(0) - s.y(b.m)} fill="var(--link)" opacity={0.45} />
              </g>
            ))}
            {path.slice(1).map((p, k) => {
              const [, a1, f1] = p.split(",").map(Number);
              const [, a0, f0] = path[k].split(",").map(Number);
              return Math.abs(a1 - a0) > 0.05 ? null : <line key={k} x1={s.x(a0)} y1={s.y(f0)} x2={s.x(a1)} y2={s.y(f1)} stroke="var(--error)" strokeWidth={1.8} />;
            })}
          </>
        )}
      </Plot>
      <Readout>
        {`U(P, f, α) = ${fmt(U, 4)}, L(P, f, α) = ${fmt(L, 4)}, gap ${fmt(U - L, 4)}. ${bad ? "Here f and α both jump just after x = ½, and the box over the jump always has height gap 1 and width at least ½: the gap never falls below ½, so f is not integrable with respect to α." : "The red curve plots f against α; jumps of α leave a horizontal gap that a single box fills, with height set by f near the jump."}`}
      </Readout>
    </Viz>
  );
}
