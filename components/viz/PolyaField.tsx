"use client";

import { useState } from "react";
import { abs, Arrow, by, type C, c, conj, I, integral, inv, minus, over, plus, polar, times } from "./complex";
import { Circ, Handle, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

const FUN = {
  inv: { label: "1/z", f: (z: C) => inv(z) },
  iinv: { label: "i/z", f: (z: C) => over(I, z) },
  square: { label: "z²", f: (z: C) => times(z, z) },
  two: { label: "1/(z − 1) − 1/(z + 1)", f: (z: C) => minus(inv(minus(z, c(1))), inv(plus(z, c(1)))) },
  conj: { label: "z̄ (not holomorphic)", f: (z: C) => conj(z) },
};
type Fn = keyof typeof FUN;

/** The integral of f as work and flux of the Pólya field, the conjugate of f. */
export function PolyaField() {
  const [k, setK] = useState<Fn>("inv");
  const [a, setA] = useState<C>(c(0.3, 0.2));
  const [r, setR] = useState(1);
  const { f } = FUN[k];
  const pts = Array.from({ length: 721 }, (_, j) => plus(a, polar(r, (j * Math.PI) / 360)));
  const v = integral(f, pts);
  const grid: C[] = [];
  for (let x = -2.4; x <= 2.41; x += 0.4) for (let y = -2; y <= 2.01; y += 0.4) grid.push(c(x, y));
  const len = (z: C) => by(z, Math.min(0.32, 0.18 * abs(z)) / Math.max(1e-9, abs(z)));
  const clean = (x: number) => (Math.abs(x) < 0.01 ? 0 : x);
  return (
    <Viz label="work and flux">
      <Controls>
        <Choice label="f(z)" options={(Object.keys(FUN) as Fn[]).map((m) => ({ value: m, label: FUN[m].label }))} value={k} onChange={setK} />
        <Stepper label="radius" value={r} min={0.4} max={1.8} step={0.1} onChange={setR} format={(x) => x.toFixed(1)} />
      </Controls>
      <Stage xmin={-2.6} xmax={2.6} ymin={-2.2} ymax={2.2} label="The Pólya field of f and a circle" grid={false} axes>
        {(s) => (
          <>
            {grid.map((z, j) => { const w = conj(f(z)); return Number.isFinite(abs(w)) && abs(w) > 1e-6 ? <Arrow key={j} a={z} b={plus(z, len(w))} s={s} width={1.3} opacity={0.5} /> : null; })}
            <Circ c={a} r={r} s={s} cls="tone-a" width={2.6} />
            {Array.from({ length: 20 }, (_, j) => {
              const u = polar(1, (j * Math.PI) / 10);
              const z = plus(a, by(u, r));
              const w = conj(f(z));
              const out = w.x * u.x + w.y * u.y;
              return <Arrow key={j} a={z} b={plus(z, by(w, Math.min(0.5, 0.35 * abs(w)) / Math.max(1e-9, abs(w))))} s={s} cls={out > 0 ? "tone-c" : "tone-b"} />;
            })}
            <Handle p={a} s={s} name="a" onMove={setA} />
          </>
        )}
      </Stage>
      <Readout>
        ∮ f dz = work + i · flux: work along the circle {fmt(clean(v.x), 2)}, flux out of it {fmt(clean(v.y), 2)}. Red arrows flow out, green arrows flow in. {k === "conj" ? "Here the field is z itself: it has sources everywhere, and the flux is twice the area." : "Where f is holomorphic nothing is created: only the singular points inside count."}
      </Readout>
    </Viz>
  );
}
