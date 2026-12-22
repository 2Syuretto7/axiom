"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

const base = (t: number) => 0.5 * Math.sin(5 * t);
/** Neighbourhoods of a function: finitely many gates, or a gate at every point. */
export function FunctionGates() {
  const [mode, setMode] = useState("product");
  const [k, setK] = useState(4);
  const [e, setE] = useState(0.3);
  const [g, setG] = useState("wild");
  const gates = Array.from({ length: k }, (_, i) => (i + 0.5) / k);
  const width = (t: number) => e * (0.25 + t);
  const cand: Record<string, { label: string; f: (t: number) => number }> = {
    wild: { label: "wild between the gates", f: (t) => base(t) + 1.1 * Math.cos(k * Math.PI * t) },
    shift: { label: "shifted by 0.2", f: (t) => base(t) + 0.2 },
    spike: { label: "one spike", f: (t) => base(t) + 1.2 * Math.max(0, 1 - Math.abs(t - 0.31) * 40) },
    small: { label: "shifted by 0.02", f: (t) => base(t) + 0.02 },
  };
  const h = cand[g].f;
  const inside = mode === "product" ? gates.every((t) => Math.abs(h(t) - base(t)) < e) : Array.from({ length: 401 }, (_, i) => i / 400).every((t) => Math.abs(h(t) - base(t)) < width(t));
  const X = (t: number) => 24 + t * 490;
  const Y = (v: number) => 130 - v * 66;
  const path = (f: (t: number) => number) => Array.from({ length: 401 }, (_, i) => `${i ? "L" : "M"}${X(i / 400).toFixed(1)} ${Y(f(i / 400)).toFixed(1)}`).join(" ");
  const tube = Array.from({ length: 101 }, (_, i) => i / 100);
  return (
    <Viz label="gates for a function">
      <Controls>
        <Choice label="topology" options={[{ value: "product", label: "product topology" }, { value: "box", label: "box topology" }]} value={mode} onChange={setMode} />
        {mode === "product" ? <Stepper label="gates" value={k} min={1} max={9} onChange={setK} /> : null}
        <Stepper label="ε" value={e} min={0.05} max={0.5} step={0.05} onChange={setE} format={(n) => fmt(n, 2)} />
        <Choice label="test function" options={Object.keys(cand).map((v) => ({ value: v, label: cand[v].label }))} value={g} onChange={setG} />
      </Controls>
      <svg viewBox="0 0 540 260" role="img" aria-label="Graph of f, its neighbourhood, and the test function g" style={{ width: "100%", maxWidth: 580 }}>
        {mode === "box" ? <polygon points={[...tube.map((t) => `${X(t)},${Y(base(t) + width(t))}`), ...[...tube].reverse().map((t) => `${X(t)},${Y(base(t) - width(t))}`)].join(" ")} fill="var(--success)" fillOpacity={0.2} /> : null}
        <path d={path(base)} fill="none" stroke="currentColor" strokeWidth={2} />
        <path d={path(h)} fill="none" stroke={inside ? "var(--link)" : "var(--error)"} strokeWidth={2} />
        {mode === "product" ? gates.map((t) => (
          <g key={t} stroke="var(--success)" strokeWidth={3}>
            <line x1={X(t)} x2={X(t)} y1={Y(base(t) + e)} y2={Y(base(t) - e)} />
            <line x1={X(t) - 6} x2={X(t) + 6} y1={Y(base(t) + e)} y2={Y(base(t) + e)} />
            <line x1={X(t) - 6} x2={X(t) + 6} y1={Y(base(t) - e)} y2={Y(base(t) - e)} />
          </g>
        )) : null}
      </svg>
      <Readout>The test function {inside ? "lies in" : "is not in"} this neighbourhood of f. {mode === "product" ? "Only its values at the gates count. However many gates you set, there are functions that pass them all and are far from f elsewhere." : "There is a condition at every single t, and its strictness may vary with t. Here the tube is narrowest on the left. Even a function shifted by a tiny constant can fail, if the box is chosen after the function."}</Readout>
    </Viz>
  );
}
