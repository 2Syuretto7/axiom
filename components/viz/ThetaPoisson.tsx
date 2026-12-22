"use client";

import { useState } from "react";
import { Pair } from "./complex";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { curve, fmt, Plot } from "./plot";

/** The two series for the theta function: few terms of one, many of the other. */
export function ThetaPoisson() {
  const [k, setK] = useState(-2);
  const t = 2 ** (k / 2);
  const N = 7;
  const n = Array.from({ length: 2 * N + 1 }, (_, j) => j - N);
  const A = n.map((m) => Math.exp(-Math.PI * m * m * t));
  const B = n.map((m) => Math.exp((-Math.PI * m * m) / t) / Math.sqrt(t));
  const full = (u: number) => { let v = 1; for (let m = 1; m < 200; m++) v += 2 * Math.exp(-Math.PI * m * m * u); return v; };
  const need = (u: number) => { let m = 0; while (Math.exp(-Math.PI * (m + 1) ** 2 * u) > 1e-8) m++; return 2 * m + 1; };
  const top = Math.max(1, 1 / Math.sqrt(t)) * 1.1;
  const row = (v: number[], f: (x: number) => number, cls: string, label: string) => (
    <Plot xmin={-N - 0.5} xmax={N + 0.5} ymin={0} ymax={top} width={380} height={230} label={label}>
      {(s) => (
        <>
          <path d={curve(f, -N - 0.5, N + 0.5, s, 500)} fill="none" stroke="currentColor" opacity={0.4} />
          {n.map((m, j) => <line key={m} x1={s.x(m)} x2={s.x(m)} y1={s.y(0)} y2={s.y(v[j])} stroke={cls} strokeWidth={9} />)}
        </>
      )}
    </Plot>
  );
  return (
    <Viz label="one function, two series">
      <Controls>
        <Stepper label="t" value={k} min={-7} max={7} onChange={setK} format={(j) => fmt(2 ** (j / 2), 2)} />
      </Controls>
      <Pair names={["exp(−πn²t)", "exp(−πn²/t)/√t"]}
        left={row(A, (x) => Math.exp(-Math.PI * x * x * t), "var(--link)", "Terms of the first series")}
        right={row(B, (x) => Math.exp((-Math.PI * x * x) / t) / Math.sqrt(t), "var(--success)", "Terms of the transformed series")}
      />
      <Readout>
        Both rows of bars have the same sum: ϑ({fmt(t, 2)}) = {fmt(full(t), 6)} and ϑ(1/t)/√t = {fmt(full(1 / t) / Math.sqrt(t), 6)}. For eight decimals the first series needs {need(t)} terms, the second {need(1 / t)}.
      </Readout>
    </Viz>
  );
}
