"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

export function Distributive({ a: a0 = "4", b: b0 = "6", c: c0 = "3" }: Record<string, string>) {
  const [a, setA] = useState(Number(a0));
  const [b, setB] = useState(Number(b0));
  const [c, setC] = useState(Number(c0));
  const cells = [];
  for (let r = 0; r < a; r++) for (let k = 0; k < b + c; k++) cells.push(<span key={`${r}-${k}`} className={`viz-cell ${k < b ? "on" : "mark"}`} />);

  return (
    <Viz>
      <Controls>
        <Stepper label="a (rows)" value={a} min={1} max={8} onChange={setA} />
        <Stepper label="b" value={b} min={0} max={10} onChange={setB} />
        <Stepper label="c" value={c} min={0} max={10} onChange={setC} />
      </Controls>
      <div
        className="viz-grid"
        style={{ gridTemplateColumns: `repeat(${b + c}, 14px)` }}
        role="img"
        aria-label={`A rectangle ${a} by ${b + c}, split into ${a} by ${b} and ${a} by ${c}`}
      >
        {cells}
      </div>
      <p className="mono-line">
        {a} × ({b} + {c}) = {a} × {b} + <span className="hot">{a} × {c}</span> = {a * b} + <span className="hot">{a * c}</span> ={" "}
        {a * (b + c)}
      </p>
      <Readout>
        The whole rectangle has {a} rows of {b + c}. Count the grey part and the coloured part separately and you get the same
        total: that is the distributive law.
      </Readout>
    </Viz>
  );
}
