"use client";

import { useState } from "react";
import { abs, by, type C, c, levels, minus, plus, polar } from "./complex";
import { Handle, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

/** Curves on which the product of the distances from the foci is constant. */
export function Cassinian() {
  const [a, setA] = useState<C[]>([c(-1), c(1)]);
  const [k, setK] = useState(10);
  const g = (z: C) => a.reduce((t, q) => t * abs(minus(z, q)), 1);
  const l = k / 10;
  const saddle = a.length === 2 ? g(by(plus(a[0], a[1]), 0.5)) : NaN;
  return (
    <Viz label="Cassinian curves">
      <Controls>
        <Choice label="foci" options={[{ value: "2", label: "two foci" }, { value: "3", label: "three foci" }]} value={a.length === 2 ? "2" : "3"} onChange={(v) => setA(v === "2" ? [c(-1), c(1)] : [polar(1, Math.PI / 2), polar(1, (7 * Math.PI) / 6), polar(1, (11 * Math.PI) / 6)])} />
        <Stepper label="product of the distances" value={k} min={1} max={40} onChange={setK} format={(n) => (n / 10).toFixed(1)} />
      </Controls>
      <Stage xmin={-2.6} xmax={2.6} ymin={-2.1} ymax={2.1} axes label="Curves of constant product of distances from the foci">
        {(s) => {
          const d = levels(g, [0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4, 6, l], s, 100);
          return (
            <>
              {d.map((q, j) => <path key={j} d={q} fill="none" stroke={j === 9 ? "var(--error)" : "currentColor"} strokeWidth={j === 9 ? 3 : 1} opacity={j === 9 ? 1 : 0.35} />)}
              {a.map((q, j) => <Handle key={j} p={q} s={s} name={`a${"₁₂₃"[j]}`} onMove={(v) => setA(a.map((o, i) => (i === j ? v : o)))} />)}
            </>
          );
        }}
      </Stage>
      <Readout>
        The red curve is |P(z)| = {l.toFixed(1)}, where P has its zeros at the foci.
        {Number.isNaN(saddle) ? " For small values it consists of three ovals. They melt together one after the other as the value grows." : ` It is a figure of eight for the value ${saddle.toFixed(2)}, two ovals below it and one curve above it.`}
      </Readout>
    </Viz>
  );
}
