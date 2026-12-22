"use client";

import { useState } from "react";
import { type C, c, Curve, I, inv, minus, Paint, plus, polar, show, zeros } from "./complex";
import { Handle, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

const PS: Record<string, { r: C[]; label: string }> = {
  a: { r: [c(1), c(-1)], label: "z² − 1" },
  b: { r: [0, 1, 2].map((k) => polar(1, (2 * Math.PI * k) / 3)), label: "z³ − 1" },
  d: { r: zeros([c(2), c(-2), c(0), c(1)]), label: "z³ − 2z + 2" },
  e: { r: [c(1), I, c(-1), c(0, -1), c(1, 1), c(-1, 1), c(-1, -1), c(1, -1)], label: "(z⁴ − 1)(z⁴ + 4)" },
};
const INK = [[60, 120, 220], [40, 160, 100], [220, 90, 80], [230, 170, 50], [140, 90, 200], [50, 180, 190], [220, 110, 180], [130, 130, 130]];

/** Every starting point of Newton's method is coloured by the zero to which it leads. */
export function NewtonBasins() {
  const [k, setK] = useState("b");
  const [z, setZ] = useState<C>(c(-0.6, 0.3));
  const [zoom, setZoom] = useState(0);
  const [mid, setMid] = useState<C>(c(0));
  const { r } = PS[k];
  const step = (w: C): C => {
    const q = r.reduce((t, a) => plus(t, inv(minus(w, a))), c(0));
    return minus(w, inv(q));
  };
  const run = (w: C): [number, number] => {
    let v = w;
    for (let n = 0; n < 40; n++) {
      const j = r.findIndex((a) => Math.abs(v.x - a.x) + Math.abs(v.y - a.y) < 0.01);
      if (j >= 0) return [j, n];
      v = step(v);
    }
    return [-1, 40];
  };
  const path = [z];
  for (let n = 0; n < 12; n++) {
    const p = path[path.length - 1];
    const q = step(p);
    if (!Number.isFinite(q.x)) break;
    path.push(q);
  }
  const [to, count] = run(z);
  const h = 2 / 3 ** zoom;
  return (
    <Viz label="which zero does Newton find?">
      <Controls>
        <Choice label="polynomial" options={Object.entries(PS).map(([value, o]) => ({ value, label: o.label }))} value={k} onChange={setK} />
        <Stepper label="zoom to z₀" value={zoom} min={0} max={6} onChange={(n) => { setZoom(n); setMid(n === 0 ? c(0) : z); }} format={(n) => `${3 ** n}×`} />
      </Controls>
      <Stage xmin={mid.x - h} xmax={mid.x + h} ymin={mid.y - h} ymax={mid.y + h} width={440} label="Basins of attraction of Newton's method">
        {(s) => (
          <>
            <Paint s={s} n={200} opacity={0.85} at={(w) => {
              const [j, n] = run(w);
              if (j < 0) return [0, 0, 0];
              const f = Math.max(0.35, 1 - n / 16);
              return INK[j].map((v) => v * f + 20);
            }} />
            <Curve pts={path} s={s} width={1.6} reach={40} />
            {path.slice(1).map((p, j) => <circle key={j} cx={s.x(p.x)} cy={s.y(p.y)} r={3.5} fill="#fff" stroke="#000" />)}
            {r.map((a, j) => <circle key={`r${j}`} cx={s.x(a.x)} cy={s.y(a.y)} r={5} fill="#000" stroke="#fff" strokeWidth={1.5} />)}
            <Handle p={z} s={s} name="z₀" onMove={setZ} snap={h / 200} step={h / 20} />
          </>
        )}
      </Stage>
      <Readout>
        {to < 0 ? "From here the iteration does not settle on a zero within 40 steps." : `From z₀ = ${show(z, 3)} the iteration comes within 0.01 of the zero ${show(r[to])} after ${count} steps.`} Darker means slower.{k === "a" ? " Here Cayley's answer is plain to see." : k === "d" ? " The black part around 0 never finds a zero: it is caught between 0 and 1." : " Put z₀ on a border and zoom in: all colours are there again."}
      </Readout>
    </Viz>
  );
}
