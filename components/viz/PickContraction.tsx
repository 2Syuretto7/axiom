"use client";

import { useState } from "react";
import { abs, by, type C, c, conj, Curve, minus, over, Pair, plus, polar, sample, times } from "./complex";
import { Circ, Dot, Handle, Stage } from "./geo";
import { Choice, Controls, Readout, Viz } from "./parts";
import { fmt } from "./plot";

const SELF = { square: "z²", cube: "z³", mix: "z (z + 0.6)/(1 + 0.6z)", move: "a motion", half: "(z² + z)/2" };
type Self = keyof typeof SELF;
/** Euclidean and hyperbolic distance of two points and of their images. */
export function PickContraction() {
  const [k, setK] = useState<Self>("square");
  const [a, setA] = useState<C>(c(0.75, 0));
  const [b, setB] = useState<C>(c(0.5, 0));
  const f = (z: C): C => (k === "square" ? times(z, z) : k === "cube" ? times(z, times(z, z)) : k === "mix" ? times(z, over(plus(z, c(0.6)), plus(c(1), by(z, 0.6)))) : k === "move" ? over(plus(times(z, polar(1, 1)), c(0, 0.5)), plus(c(1), times(c(0, -0.5), times(z, polar(1, 1))))) : by(plus(times(z, z), z), 0.5));
  const psi = (u: C, z: C) => over(minus(u, z), minus(c(1), times(conj(u), z)));
  const H = (u: C, v: C) => { const d = Math.min(1 - 1e-12, abs(psi(u, v))); return Math.log((1 + d) / (1 - d)); };
  const A = f(a);
  const B = f(b);
  const h = H(a, b);
  const circle = (m: C, r: number) => sample((t) => psi(m, polar(Math.tanh(r / 2), t)), 0, 2 * Math.PI, 160);
  const path = (u: C, v: C) => { const w = psi(u, v); return sample((t) => psi(u, by(w, t)), 0, 1, 40); };
  const clampD = (z: C) => (abs(z) > 0.96 ? by(z, 0.96 / abs(z)) : z);
  return (
    <Viz label="distances before and after">
      <Controls><Choice label="f(z)" options={(Object.keys(SELF) as Self[]).map((v) => ({ value: v, label: SELF[v] }))} value={k} onChange={setK} /></Controls>
      <Pair names={["z", "f(z)"]}
        left={<Stage xmin={-1.1} xmax={1.1} ymin={-1.1} ymax={1.1} label="Two points and an h-circle" grid={false}>{(s) => <><Circ c={c(0)} r={1} s={s} width={2} />{[h / 3, (2 * h) / 3, h].map((r, j) => <Curve key={j} pts={circle(a, r)} s={s} cls="tone-a" width={j === 2 ? 2.5 : 1} />)}<Curve pts={path(a, b)} s={s} width={2} /><Handle p={a} s={s} name="a" onMove={(z) => setA(clampD(z))} /><Handle p={b} s={s} name="b" onMove={(z) => setB(clampD(z))} /></>}</Stage>}
        right={<Stage xmin={-1.1} xmax={1.1} ymin={-1.1} ymax={1.1} label="The images and the h-circle of the same size" grid={false}>{(s) => <><Circ c={c(0)} r={1} s={s} width={2} />{[h / 3, (2 * h) / 3, h].map((r, j) => <Curve key={j} pts={circle(A, r)} s={s} cls="tone-a" width={j === 2 ? 2.5 : 1} />)}<Curve pts={path(a, b).map(f)} s={s} cls="tone-c" width={2} /><Dot p={A} s={s} name="A" /><Dot p={B} s={s} name="B" /></>}</Stage>} />
      <Readout>
        Euclidean distance: |a − b| = {fmt(abs(minus(a, b)), 3)}, |A − B| = {fmt(abs(minus(A, B)), 3)}. Hyperbolic distance: H(a, b) = {fmt(h, 3)}, H(A, B) = {fmt(H(A, B), 3)}. The outer blue circles have the same h-radius H(a, b). B lies {k === "move" ? "on the circle about A, because f is a motion" : "inside the circle about A"}.
      </Readout>
    </Viz>
  );
}
