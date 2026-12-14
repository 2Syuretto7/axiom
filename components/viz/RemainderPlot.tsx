"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";
import { evalPoly, polyString } from "./poly";

export function RemainderPlot() {
  const [c, setC] = useState([6, -1, -4, 1]); // x³ − 4x² − x + 6 = (x + 1)(x − 2)(x − 3)
  const [a, setA] = useState(1);
  const p = (x: number) => evalPoly(c, x);
  // Remainder by synthetic division, computed separately from evaluation.
  const top = [...c].reverse();
  let acc = 0;
  for (const t of top) acc = acc * a + t;
  const r = acc;
  const pa = p(a);
  const set = (k: number) => (v: number) => setC(c.map((x, i) => (i === k ? v : x)));
  const roots: number[] = [];
  for (let x = -6; x <= 6; x++) if (p(x) === 0) roots.push(x);

  return (
    <Viz>
      <Controls>
        {[3, 2, 1, 0].map((k) => (
          <Stepper key={k} label={k === 0 ? "const" : k === 1 ? "x" : k === 2 ? "x²" : "x³"} value={c[k]} min={k === 3 ? 1 : -9} max={9} onChange={set(k)} format={fmt} />
        ))}
      </Controls>
      <Controls>
        <Stepper label="a" value={a} min={-5} max={5} onChange={setA} format={fmt} />
      </Controls>
      <p className="mono-line">p(x) = {polyString(c)}</p>
      <Plot xmin={-6} xmax={6} ymin={-20} ymax={20} width={460} height={340} label={`Graph of p; the point at x = ${a} has height ${fmt(pa)}`}>
        {(s) => (
          <>
            <path d={curve(p, -6, 6, s)} fill="none" stroke="var(--link)" strokeWidth={2} />
            {roots.map((x) => (
              <circle key={x} cx={s.x(x)} cy={s.y(0)} r={4} fill="var(--success)" />
            ))}
            <line x1={s.x(a)} x2={s.x(a)} y1={s.y(0)} y2={s.y(Math.max(-20, Math.min(20, pa)))} stroke="currentColor" strokeDasharray="3 3" />
            {Math.abs(pa) <= 20 ? <circle cx={s.x(a)} cy={s.y(pa)} r={6} fill="var(--text)" /> : null}
          </>
        )}
      </Plot>
      <p className="mono-line">
        p({fmt(a)}) = <span className="hot">{fmt(pa)}</span> &nbsp; remainder on dividing by x {a < 0 ? `+ ${fmt(-a)}` : `− ${fmt(a)}`} = <span className="hot">{fmt(r)}</span>
      </p>
      <Readout>
        The height of the curve at x = {fmt(a)} and the remainder from division are worked out in completely different ways, and they always agree.{" "}
        {pa === 0 ? `Here both are 0: x = ${fmt(a)} is a root, and x ${a < 0 ? `+ ${fmt(-a)}` : `− ${fmt(a)}`} is a factor.` : "Move a to a green dot, a root, and the remainder becomes 0."}
      </Readout>
    </Viz>
  );
}
