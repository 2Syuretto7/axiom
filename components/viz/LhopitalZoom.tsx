"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "cube" | "exp" | "log" | "sin";
const P: Record<Key, { name: string; f: (x: number) => number; g: (x: number) => number; fd: (x: number) => number; gd: (x: number) => number; a: number; fn: string; gn: string }> = {
  cube: { name: "(x³ − 1)/(x − 1) at 1", f: (x) => x ** 3 - 1, g: (x) => x - 1, fd: (x) => 3 * x * x, gd: () => 1, a: 1, fn: "x³ − 1", gn: "x − 1" },
  exp: { name: "(eˣ − 1)/sin 2x at 0", f: (x) => Math.exp(x) - 1, g: (x) => Math.sin(2 * x), fd: Math.exp, gd: (x) => 2 * Math.cos(2 * x), a: 0, fn: "eˣ − 1", gn: "sin 2x" },
  log: { name: "ln x/(x² − 1) at 1", f: Math.log, g: (x) => x * x - 1, fd: (x) => 1 / x, gd: (x) => 2 * x, a: 1, fn: "ln x", gn: "x² − 1" },
  sin: { name: "sin 3x/tan x at 0", f: (x) => Math.sin(3 * x), g: Math.tan, fd: (x) => 3 * Math.cos(3 * x), gd: (x) => 1 / Math.cos(x) ** 2, a: 0, fn: "sin 3x", gn: "tan x" },
};

/** Two functions vanishing at the same point: zoom in and their ratio becomes the ratio of their slopes. */
export function LhopitalZoom() {
  const [key, setKey] = useState<Key>("cube");
  const [z, setZ] = useState(0);
  const F = P[key];
  const w = 0.8 / 3 ** z;
  const a = F.a;
  const x = a + w / 2;
  const r = F.f(x) / F.g(x);
  const lim = F.fd(a) / F.gd(a);
  const span = Math.max(Math.abs(F.f(a + w)), Math.abs(F.g(a + w)), Math.abs(F.f(a - w)), Math.abs(F.g(a - w))) * 1.1;
  return (
    <Viz label="L'Hôpital's rule by zooming">
      <Controls>
        <Choice label="Limit" value={key} onChange={(k) => { setKey(k); setZ(0); }} options={(Object.keys(P) as Key[]).map((k) => ({ value: k, label: P[k].name }))} />
      </Controls>
      <Controls>
        <Stepper label="zoom" value={z} min={0} max={6} onChange={setZ} format={(n) => `×${3 ** n}`} />
      </Controls>
      <p className="mono-line">
        at x = {fmt(x, 6)}: f/g = {fmt(r, 6)} · <span className="hot">f′(a)/g′(a) = {fmt(lim, 6)}</span>
      </p>
      <Plot xmin={a - w} xmax={a + w} ymin={-span} ymax={span} width={420} height={300} label={`Graphs of f(x) = ${F.fn} and g(x) = ${F.gn} near x = ${a}, both passing through zero there.`}>
        {(s) => (
          <>
            <path d={curve(F.f, a - w, a + w, s, 300)} fill="none" stroke="var(--link)" strokeWidth={2.4} />
            <path d={curve(F.g, a - w, a + w, s, 300)} fill="none" stroke="var(--success)" strokeWidth={2.4} />
            <line x1={s.x(x)} x2={s.x(x)} y1={s.y(0)} y2={s.y(F.f(x))} stroke="var(--link)" strokeWidth={5} opacity={0.4} />
            <line x1={s.x(x) + 6} x2={s.x(x) + 6} y1={s.y(0)} y2={s.y(F.g(x))} stroke="var(--success)" strokeWidth={5} opacity={0.4} />
            <circle cx={s.x(a)} cy={s.y(0)} r={4} fill="currentColor" />
          </>
        )}
      </Plot>
      <Readout>
        {`Blue is f(x) = ${F.fn}, green is g(x) = ${F.gn}; both are 0 at x = ${a}. The bars show their heights at x = ${fmt(x, 5)}, and f/g is the ratio of the bars. Zoom in: both graphs straighten into their tangent lines, so the ratio of heights becomes the ratio of slopes, ${fmt(lim, 4)}.`}
      </Readout>
    </Viz>
  );
}
