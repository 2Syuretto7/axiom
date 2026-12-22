"use client";

import { useState } from "react";
import { abs, by, type C, c, Curve, minus, Pair, plus, polar, sample, times } from "./complex";
import { Circ, Dot, Handle, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";
import { carlsonRF } from "./special";

/** The integral of dζ/√(1 − ζ⁴) from 0: the unit disc onto a square. */
const toSquare = (z: C) => { const q = times(z, z); return times(z, carlsonRF(minus(c(1), q), plus(c(1), q), c(1))); };
const HALF = 1.3110287771461;
/** Arcs about a point of the unit circle, and their shrinking images in a square. */
export function BoundarySqueeze() {
  const [t, setT] = useState(0.3);
  const [r, setR] = useState(0.4);
  const z0 = polar(1, t);
  const arc = (q: number) => {
    // points z0 + q e^{iθ} inside the unit disc
    const half = Math.acos(q / 2);
    return sample((u) => { const v = u * u * (3 - 2 * u); return plus(z0, polar(q, t + Math.PI - half + 2 * half * v)); }, 0, 1, 160).map((z) => (abs(z) > 1 - 1e-9 ? by(z, (1 - 1e-9) / abs(z)) : z));
  };
  const length = (p: C[]) => p.slice(1).reduce((s, z, j) => s + abs(minus(z, p[j])), 0);
  const image = arc(r).map(toSquare);
  const w0 = toSquare(by(z0, 1 - 1e-9));
  const rho = (q: number) => length(arc(q).map(toSquare));
  const near = Math.min(...[0, 1, 2, 3, 4].map((j) => Math.abs(t - (j * Math.PI) / 2)));
  const others = [0.8, 0.6, 0.4, 0.2, 0.1, 0.05].filter((q) => q !== r);
  const box = { xmin: -1.45, xmax: 1.45, ymin: -1.45, ymax: 1.45, grid: false } as const;
  const move = (p: C) => { const a = (Math.atan2(p.y, p.x) + 2 * Math.PI) % (2 * Math.PI); const j = Math.round(a / (Math.PI / 2)); setT(Math.abs(a - (j * Math.PI) / 2) < 0.05 ? (j * Math.PI) / 2 : a); };
  return (
    <Viz label="arcs that must shrink">
      <Controls><Stepper label="radius r" value={r} min={0.05} max={1} step={0.05} onChange={setR} format={(v) => fmt(v, 2)} /></Controls>
      <Pair names={["the disc", "the square"]}
        left={<Stage {...box} label="Unit disc with arcs about a boundary point">{(s) => <><Circ c={c(0)} r={1} s={s} width={2} />{others.map((q) => <Curve key={q} pts={arc(q)} s={s} cls="tone-a" width={1} />)}<Curve pts={arc(r)} s={s} cls="tone-c" width={3.5} /><Handle p={z0} s={s} name="z₀" onMove={move} /></>}</Stage>}
        right={<Stage {...box} label="Square with the images of the arcs">{(s) => <><Curve pts={[c(HALF), c(0, HALF), c(-HALF), c(0, -HALF)]} s={s} closed width={2} />{others.map((q) => <Curve key={q} pts={arc(q).map(toSquare)} s={s} cls="tone-a" width={1} />)}<Curve pts={image} s={s} cls="tone-c" width={3.5} /><Dot p={w0} s={s} name="F(z₀)" /></>}</Stage>} />
      <Readout>
        The red arc has the radius {fmt(r, 2)}, and its image the length {fmt(length(image), 3)}. For r = 0.1, 0.01, 0.001 the length is {[0.1, 0.01, 0.001].map((q) => fmt(rho(q), 3)).join(", ")}. {near < 1e-9 ? "z₀ goes to a corner of 90°: the length falls only like √r." : "z₀ goes to an inner point of a side: for small r the length falls like r."}
      </Readout>
    </Viz>
  );
}
