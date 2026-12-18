"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "p" | "nlog" | "nlog2";
type Box = "upper" | "lower";
const PS = [0.5, 0.8, 1, 1.1, 1.5, 2, 3];
const NAMES: Record<Key, string> = {
  p: "p-series Σ 1/nᵖ",
  nlog: "Σ 1/(n ln n), from n = 2",
  nlog2: "Σ 1/(n ln² n), from n = 2",
};

/** The integral test: the terms of a series as rectangles of width 1, above or below the graph of f, with the bounds the integral gives for the partial sums and for the remainder. */
export function IntegralTest() {
  const [key, setKey] = useState<Key>("p");
  const [pi, setPi] = useState(5);
  const [N, setN] = useState(8);
  const [box, setBox] = useState<Box>("upper");
  const p = PS[pi];
  const n0 = key === "p" ? 1 : 2;
  const f = (x: number): number =>
    key === "p" ? Math.pow(x, -p) : key === "nlog" ? 1 / (x * Math.log(x)) : 1 / (x * Math.log(x) * Math.log(x));
  // ∫_a^b f, and the tail ∫_a^∞ f (Infinity when it diverges)
  const integral = (a: number, b: number): number => {
    if (key === "p") return p === 1 ? Math.log(b / a) : (Math.pow(b, 1 - p) - Math.pow(a, 1 - p)) / (1 - p);
    if (key === "nlog") return Math.log(Math.log(b)) - Math.log(Math.log(a));
    return 1 / Math.log(a) - 1 / Math.log(b);
  };
  const tail = (a: number): number => {
    if (key === "p") return p > 1 ? Math.pow(a, 1 - p) / (p - 1) : Infinity;
    if (key === "nlog") return Infinity;
    return 1 / Math.log(a);
  };
  let SN = 0;
  for (let n = n0; n <= N; n++) SN += f(n);
  // the sum, when finite: many terms plus a midpoint estimate of the rest
  let sum: number | null = null;
  if (Number.isFinite(tail(2))) {
    const M = 20000;
    let acc = 0;
    for (let n = n0; n <= M; n++) acc += f(n);
    sum = acc + tail(M + 0.5);
  }
  const below = integral(n0, N + 1);
  const above = f(n0) + integral(n0, N);
  const ymax = f(n0) * 1.12;
  const bars: { x0: number; h: number }[] = [];
  for (let n = n0; n <= N; n++) bars.push({ x0: box === "upper" ? n : n - 1, h: f(n) });
  const visible = box === "upper" ? bars : bars.slice(1);
  const xmin = n0 - 0.3;
  const diverges = sum === null;
  return (
    <Viz label="integral test">
      <Controls>
        <Choice label="Series" value={key} onChange={setKey} options={(Object.keys(NAMES) as Key[]).map((k) => ({ value: k, label: NAMES[k] }))} />
        {key === "p" ? <Stepper label="p" value={pi} min={0} max={PS.length - 1} onChange={setPi} format={(i) => String(PS[i])} /> : null}
        <Stepper label="terms up to N" value={N} min={n0 + 1} max={20} onChange={setN} />
        <Choice label="Rectangles" value={box} onChange={setBox} options={[{ value: "upper", label: "on [n, n + 1]: above the curve" }, { value: "lower", label: "on [n − 1, n]: below the curve" }]} />
      </Controls>
      <p className="mono-line">
        ∫ from {n0} to {N + 1} of f = {fmt(below, 4)} &lt; S_{N} = {fmt(SN, 4)} &lt; a_{n0} + ∫ from {n0} to {N} of f = {fmt(above, 4)}
      </p>
      <p className="mono-line">
        <span className="hot">
          {diverges
            ? `∫ from ${n0} to ∞ of f is infinite, so the partial sums are unbounded: the series diverges.`
            : `sum ≈ ${fmt(sum as number, 5)}, and S_${N} + ∫ from ${N + 1} to ∞ = ${fmt(SN + tail(N + 1), 5)} < sum < S_${N} + ∫ from ${N} to ∞ = ${fmt(SN + tail(N), 5)}`}
        </span>
      </p>
      <Plot xmin={xmin} xmax={N + 1.5} ymin={0} ymax={ymax} width={520} height={280} label={`The terms of ${NAMES[key]} as rectangles of width 1, ${box === "upper" ? "on [n, n + 1], lying above" : "on [n − 1, n], lying below"} the graph of f.`}>
        {(s) => (
          <>
            {visible.map((b, i) => (
              <rect key={i} x={s.x(b.x0)} y={s.y(b.h)} width={s.x(b.x0 + 1) - s.x(b.x0)} height={s.y(0) - s.y(b.h)} fill="var(--link)" fillOpacity={0.18} stroke="var(--link)" strokeWidth={1} />
            ))}
            <path d={curve(f, n0, N + 1.5, s)} fill="none" stroke="var(--error)" strokeWidth={2} />
          </>
        )}
      </Plot>
      <Readout>
        {box === "upper"
          ? `Each rectangle on [n, n + 1] has height aₙ = f(n) and, because f decreases, covers the area under the curve there. So the partial sum exceeds the integral from ${n0} to N + 1: if that integral grows without bound, so do the partial sums.`
          : `Each rectangle on [n − 1, n] has height aₙ = f(n) and fits under the curve. So the partial sum, less its first term, is below the integral from ${n0} to N: if the integral to ∞ is finite, the increasing partial sums are bounded, and converge.`}
      </Readout>
    </Viz>
  );
}
