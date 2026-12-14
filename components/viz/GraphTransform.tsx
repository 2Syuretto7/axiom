"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Base = "sq" | "abs" | "sqrt" | "cube" | "recip";
const BASE: Record<Base, { name: string; f: (x: number) => number }> = {
  sq: { name: "x²", f: (x) => x * x },
  abs: { name: "|x|", f: (x) => Math.abs(x) },
  sqrt: { name: "√x", f: (x) => (x >= 0 ? Math.sqrt(x) : NaN) },
  cube: { name: "x³", f: (x) => x ** 3 },
  recip: { name: "1/x", f: (x) => (x === 0 ? NaN : 1 / x) },
};

/** y = a·f(b(x − h)) + k drawn over the faint graph of f. */
export function GraphTransform() {
  const [base, setBase] = useState<Base>("sqrt");
  const [a, setA] = useState(1);
  const [b, setB] = useState(1);
  const [h, setH] = useState(0);
  const [k, setK] = useState(0);
  const f = BASE[base].f;
  const g = (x: number) => a * f(b * (x - h)) + k;
  const inner = `${b === 1 ? "" : b === -1 ? "−" : fmt(b)}${b === 1 && h === 0 ? "x" : h === 0 ? "x" : `(x ${h > 0 ? "−" : "+"} ${fmt(Math.abs(h))})`}`;
  const formula = `y = ${a === 1 ? "" : a === -1 ? "−" : fmt(a)}f(${inner})${k === 0 ? "" : ` ${k > 0 ? "+" : "−"} ${fmt(Math.abs(k))}`}`;
  const steps: string[] = [];
  if (b === -1) steps.push("reflect in the y-axis");
  else if (b !== 1) steps.push(`${Math.abs(b) > 1 ? "squeeze" : "widen"} horizontally: widths divided by ${fmt(Math.abs(b))}${b < 0 ? ", and reflect in the y-axis" : ""}`);
  if (h !== 0) steps.push(`move ${fmt(Math.abs(h))} to the ${h > 0 ? "right" : "left"}`);
  if (a === -1) steps.push("reflect in the x-axis");
  else if (a !== 1) steps.push(`multiply heights by ${fmt(a)}${a < 0 ? " (which also reflects in the x-axis)" : ""}`);
  if (k !== 0) steps.push(`move ${fmt(Math.abs(k))} ${k > 0 ? "up" : "down"}`);
  const sample = steps.length ? steps.join(", then ") : "";
  const limit = base === "recip" ? 60 : 1e4;
  return (
    <Viz>
      <Controls>
        <Choice
          label="Start from f(x) ="
          value={base}
          onChange={setBase}
          options={(Object.keys(BASE) as Base[]).map((key) => ({ value: key, label: `f(x) = ${BASE[key].name}` }))}
        />
      </Controls>
      <Controls>
        <Stepper label="a" value={a} min={-3} max={3} step={0.5} onChange={(v) => setA(v === 0 ? (a > 0 ? -0.5 : 0.5) : v)} format={fmt} />
        <Stepper label="b" value={b} min={-3} max={3} step={0.5} onChange={(v) => setB(v === 0 ? (b > 0 ? -0.5 : 0.5) : v)} format={fmt} />
        <Stepper label="h" value={h} min={-5} max={5} onChange={setH} format={fmt} />
        <Stepper label="k" value={k} min={-5} max={5} onChange={setK} format={fmt} />
      </Controls>
      <p className="mono-line">
        <span className="hot">{formula}</span> with f(x) = {BASE[base].name}
      </p>
      <Plot xmin={-7} xmax={7} ymin={-6} ymax={6} width={460} height={380} label={`Faint: y = ${BASE[base].name}. Bold: ${formula}. ${sample ? `Steps: ${sample}.` : ""}`}>
        {(s) => (
          <>
            <path d={curve(f, -7, 7, s, 600, limit, base === "recip" ? 20 : Infinity)} fill="none" stroke="currentColor" strokeWidth={2} opacity={0.3} />
            <path d={curve(g, -7, 7, s, 600, limit, base === "recip" ? 20 : Infinity)} fill="none" stroke="var(--link)" strokeWidth={2.5} />
          </>
        )}
      </Plot>
      <Readout>{sample ? `From the faint graph: ${sample}.` : "The bold graph is f itself, on top of the faint one. Change a number to move it."}</Readout>
    </Viz>
  );
}
