"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Input = "const" | "sine";
const TMAX = 12;

/** The solution of y′ + ky = q(t) split into a transient Ce^(−kt), which dies away, and a steady-state response that follows the input. */
export function LinearResponse() {
  const [input, setInput] = useState<Input>("sine");
  const [ki, setKi] = useState(4);
  const [y0i, setY0i] = useState(10);
  const [wi, setWi] = useState(4);
  const k = ki / 4;
  const y0 = (y0i - 6) / 2;
  const w = wi / 2;
  // steady state: for q = 1, y_s = 1/k; for q = sin(wt), y_s = (k sin wt − w cos wt)/(k² + w²)
  const ys = (t: number) => (input === "const" ? 1 / k : (k * Math.sin(w * t) - w * Math.cos(w * t)) / (k * k + w * w));
  const C = y0 - ys(0);
  const tr = (t: number) => C * Math.exp(-k * t);
  const y = (t: number) => ys(t) + tr(t);
  const q = (t: number) => (input === "const" ? 1 : Math.sin(w * t));
  const amp = input === "const" ? 1 / k : 1 / Math.sqrt(k * k + w * w);
  const lag = input === "const" ? 0 : Math.atan2(w, k);
  return (
    <Viz label="transient and steady state of a first-order linear equation">
      <Controls>
        <Choice label="Input q(t)" value={input} onChange={setInput} options={[{ value: "const", label: "constant, q = 1" }, { value: "sine", label: "q = sin ωt" }]} />
        <Stepper label="k" value={ki} min={1} max={12} onChange={setKi} format={(i) => fmt(i / 4, 2)} />
        <Stepper label="y(0)" value={y0i} min={0} max={14} onChange={setY0i} format={(i) => fmt((i - 6) / 2, 1)} />
        {input === "sine" ? <Stepper label="ω" value={wi} min={1} max={12} onChange={setWi} format={(i) => fmt(i / 2, 1)} /> : null}
      </Controls>
      <p className="mono-line">
        y = <span style={{ color: "var(--success)" }}>steady state</span> + <span style={{ color: "var(--error)" }}>transient {fmt(C, 3)}e^(−{fmt(k, 2)}t)</span> ·{" "}
        <span className="hot">{input === "const" ? `y → 1/k = ${fmt(amp, 3)}` : `amplitude 1/√(k² + ω²) = ${fmt(amp, 3)}, lag ${fmt(lag / w, 3)} time units`}</span>
      </p>
      <Plot xmin={0} xmax={TMAX} ymin={-3.2} ymax={4.2} width={520} height={300} label="The input, the steady-state response, the transient and the full solution against time.">
        {(s) => (
          <>
            <path d={curve(q, 0, TMAX, s, 600)} fill="none" stroke="currentColor" strokeWidth={1} opacity={0.4} strokeDasharray="4 3" />
            <path d={curve(ys, 0, TMAX, s, 600)} fill="none" stroke="var(--success)" strokeWidth={1.6} />
            <path d={curve(tr, 0, TMAX, s, 300)} fill="none" stroke="var(--error)" strokeWidth={1.4} opacity={0.8} />
            <path d={curve(y, 0, TMAX, s, 600)} fill="none" stroke="var(--link)" strokeWidth={2.6} />
          </>
        )}
      </Plot>
      <Readout>
        {`The thick blue curve is the solution of y′ + ${fmt(k, 2)}y = q(t) with y(0) = ${fmt(y0, 1)}; the dashed grey curve is the input. Every solution is the same steady-state response (green) plus a multiple of e^(−kt) (red), which carries the memory of the initial value and dies away. Change y(0): only the transient changes. ${input === "sine" ? "A sinusoidal input produces a sinusoidal response at the same frequency, smaller by the factor 1/√(k² + ω²) and delayed. Raise ω and the response shrinks: the equation filters out fast oscillations, which is how an RC circuit acts as a low-pass filter." : "With a constant input, the solution settles at the equilibrium 1/k, approaching it exponentially, as in mixing and cooling problems."}`}
      </Readout>
    </Viz>
  );
}
