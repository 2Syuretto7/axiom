"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type K = "dirichlet" | "fejer";
const D = (N: number, x: number) => (Math.abs(Math.sin(x / 2)) < 1e-12 ? 2 * N + 1 : Math.sin((N + 0.5) * x) / Math.sin(x / 2));
const F = (N: number, x: number) => (Math.abs(Math.sin(x / 2)) < 1e-12 ? N + 1 : Math.pow(Math.sin(((N + 1) * x) / 2) / Math.sin(x / 2), 2) / (N + 1));

/** Rudin 8.13 and exercise 8.15: the Dirichlet kernel D_N oscillates and its L¹ norm grows like (4/π²) log N; the Fejér kernel K_N is positive with integral 1 and concentrates at 0. */
export function SummabilityKernels() {
  const [kind, setKind] = useState<K>("dirichlet");
  const [N, setN] = useState(8);
  const k = (x: number) => (kind === "dirichlet" ? D(N, x) : F(N, x));
  const M = 6000;
  let I = 0;
  let L1 = 0;
  let tail = 0;
  for (let i = 0; i < M; i++) {
    const x = -Math.PI + ((i + 0.5) * 2 * Math.PI) / M;
    const v = k(x);
    I += v;
    L1 += Math.abs(v);
    if (Math.abs(x) > 0.5) tail += Math.abs(v);
  }
  I /= M;
  L1 /= M;
  tail /= M;
  const top = kind === "dirichlet" ? 2 * N + 1 : N + 1;
  return (
    <Viz label="The Dirichlet and Fejér kernels">
      <Controls>
        <Choice label="Kernel" value={kind} onChange={setKind} options={[{ value: "dirichlet", label: "Dirichlet D_N" }, { value: "fejer", label: "Fejér K_N" }]} />
        <Stepper label="N" value={N} min={1} max={60} onChange={setN} />
      </Controls>
      <Plot xmin={-Math.PI} xmax={Math.PI} ymin={-0.3 * top} ymax={1.1 * top} width={480} height={280} label={`The ${kind === "dirichlet" ? "Dirichlet" : "Fejér"} kernel with N = ${N} on [−π, π].`}>
        {(s) => (
          <>
            <line x1={s.x(-0.5)} x2={s.x(-0.5)} y1={s.y(-0.3 * top)} y2={s.y(1.1 * top)} stroke="currentColor" opacity={0.2} />
            <line x1={s.x(0.5)} x2={s.x(0.5)} y1={s.y(-0.3 * top)} y2={s.y(1.1 * top)} stroke="currentColor" opacity={0.2} />
            <path d={curve(k, -Math.PI, Math.PI, s, 1200)} fill="none" stroke={kind === "dirichlet" ? "var(--link)" : "var(--success)"} strokeWidth={1.6} />
          </>
        )}
      </Plot>
      <Readout>
        {`(1/2π)∫ kernel = ${fmt(I, 4)}. (1/2π)∫ |kernel| = ${fmt(L1, 4)}${kind === "dirichlet" ? `, compared with (4/π²) log N = ${fmt((4 / (Math.PI * Math.PI)) * Math.log(N), 4)}: it grows without bound` : ": a positive kernel, so this equals the integral"}. Mass of |kernel| outside |x| < 0.5: ${fmt(tail, 4)}${kind === "fejer" ? ", which tends to 0" : ", which does not tend to 0"}.`}
      </Readout>
    </Viz>
  );
}
