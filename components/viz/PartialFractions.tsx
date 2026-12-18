"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Term = { label: string; f: (x: number) => number };
type Ex = { name: string; f: (x: number) => number; terms: Term[]; poles: number[]; integral: string };
const EX: Record<string, Ex> = {
  distinct: {
    name: "(3x + 2) / (x³ − x² − 2x)",
    f: (x) => (3 * x + 2) / (x * x * x - x * x - 2 * x),
    terms: [
      { label: "−1/x", f: (x) => -1 / x },
      { label: "(4/3)/(x − 2)", f: (x) => 4 / 3 / (x - 2) },
      { label: "−(1/3)/(x + 1)", f: (x) => -1 / 3 / (x + 1) },
    ],
    poles: [-1, 0, 2],
    integral: "−ln|x| + (4/3) ln|x − 2| − (1/3) ln|x + 1| + C",
  },
  repeated: {
    name: "(x − 2) / ((2x − 1)²(x − 1))",
    f: (x) => (x - 2) / ((2 * x - 1) ** 2 * (x - 1)),
    terms: [
      { label: "2/(2x − 1)", f: (x) => 2 / (2 * x - 1) },
      { label: "3/(2x − 1)²", f: (x) => 3 / (2 * x - 1) ** 2 },
      { label: "−1/(x − 1)", f: (x) => -1 / (x - 1) },
    ],
    poles: [0.5, 1],
    integral: "ln|2x − 1| − 3/(2(2x − 1)) − ln|x − 1| + C",
  },
  quadratic: {
    name: "(2x − 3) / (x³ + x)",
    f: (x) => (2 * x - 3) / (x * x * x + x),
    terms: [
      { label: "−3/x", f: (x) => -3 / x },
      { label: "(3x + 2)/(x² + 1)", f: (x) => (3 * x + 2) / (x * x + 1) },
    ],
    poles: [0],
    integral: "−3 ln|x| + (3/2) ln(x² + 1) + 2 arctan x + C",
  },
};
type Key = keyof typeof EX;
const COLOURS = ["var(--link)", "var(--error)", "var(--success)"];

/** A rational function and the simple fractions that add up to it; near each pole one term dominates. */
export function PartialFractions() {
  const [key, setKey] = useState<Key>("distinct");
  const [xi, setXi] = useState(14);
  const E = EX[key];
  const x = -3 + xi * 0.25;
  const onPole = E.poles.some((p) => Math.abs(p - x) < 1e-9);
  const vals = E.terms.map((t) => t.f(x));
  const sum = vals.reduce((a, b) => a + b, 0);
  const lim = 40;
  return (
    <Viz label="partial fractions">
      <Controls>
        <Choice label="Function" value={key} onChange={(v) => setKey(v)} options={Object.keys(EX).map((k) => ({ value: k, label: EX[k].name }))} />
        <Stepper label="x" value={xi} min={0} max={24} onChange={setXi} format={(i) => fmt(-3 + i * 0.25, 2)} />
      </Controls>
      <p className="mono-line">
        {onPole ? `x = ${fmt(x, 2)} is a pole: the function is undefined there.` : <>{E.terms.map((t, i) => <span key={i} style={{ color: COLOURS[i] }}>{i ? " + " : ""}{t.label} = {fmt(vals[i], 4)}</span>)} · <span className="hot">sum {fmt(sum, 4)} = f(x) {fmt(E.f(x), 4)}</span></>}
      </p>
      <Plot xmin={-3} xmax={3} ymin={-6} ymax={6} width={500} height={320} label={`The graph of ${E.name}, with its partial fractions drawn in colour.`}>
        {(s) => (
          <>
            {E.poles.map((p) => <line key={p} x1={s.x(p)} x2={s.x(p)} y1={s.y(-6)} y2={s.y(6)} stroke="currentColor" strokeDasharray="3 4" opacity={0.5} />)}
            {E.terms.map((t, i) => <path key={i} d={curve(t.f, -3, 3, s, 1200, lim, 20)} fill="none" stroke={COLOURS[i]} strokeWidth={1.4} strokeDasharray="6 3" />)}
            <path d={curve(E.f, -3, 3, s, 1200, lim, 20)} fill="none" stroke="currentColor" strokeWidth={2.4} />
            {!onPole && Math.abs(E.f(x)) < 6 ? <circle cx={s.x(x)} cy={s.y(E.f(x))} r={4} fill="currentColor" /> : null}
          </>
        )}
      </Plot>
      <Readout>
        {`The black curve is the rational function; the dashed coloured curves are its partial fractions, which add up to it at every x. Near each pole (dotted lines) one term blows up and the others stay bounded, so that term alone decides how the function behaves there. Each piece integrates by a rule we already know, giving ${E.integral}.`}
      </Readout>
    </Viz>
  );
}
