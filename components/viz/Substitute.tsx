"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

type E = { key: string; show: string; sub: (x: string) => string; f: (x: number) => number; note: string };

const exprs: E[] = [
  { key: "a", show: "3x + 2", sub: (x) => `3 × ${x} + 2`, f: (x) => 3 * x + 2, note: "Multiply first, then add." },
  { key: "b", show: "x² − 4x", sub: (x) => `${x}² − 4 × ${x}`, f: (x) => x * x - 4 * x, note: "Square first; the minus belongs to the 4x term." },
  { key: "c", show: "−x²", sub: (x) => `−${x}²`, f: (x) => -(x * x), note: "The square comes before the minus, so −x² is never positive." },
  { key: "d", show: "(x + 1)(x − 3)", sub: (x) => `(${x} + 1)(${x} − 3)`, f: (x) => (x + 1) * (x - 3), note: "Work out each bracket, then multiply." },
];

export function Substitute({ x: x0 = "-2" }: Record<string, string>) {
  const [x, setX] = useState(Number(x0));
  const [key, setKey] = useState("b");
  const e = exprs.find((d) => d.key === key)!;
  const shownX = x < 0 ? `(${fmt(x)})` : fmt(x);
  return (
    <Viz>
      <Controls>
        <Choice label="Expression" value={key} onChange={setKey} options={exprs.map((d) => ({ value: d.key, label: d.show }))} />
      </Controls>
      <Controls>
        <Stepper label="x" value={x} min={-6} max={6} onChange={setX} format={fmt} />
      </Controls>
      <p className="mono-line">{e.show}</p>
      <p className="mono-line">= {e.sub(shownX)}</p>
      <p className="mono-line">
        = <span className="hot">{fmt(e.f(x))}</span>
      </p>
      <Readout>
        When x = {fmt(x)}, {e.show} = {fmt(e.f(x))}. {e.note}
      </Readout>
    </Viz>
  );
}
