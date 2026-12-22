"use client";

import { useState } from "react";
import { abs, by, type C, c, Curve, I, minus, over, plus, polar, sample } from "./complex";
import { Dot, Handle, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

const TYPES = { turn: "h-rotation", limit: "limit rotation", shift: "h-translation" };
type Type = keyof typeof TYPES;
/** The three kinds of motion of the upper half-plane acting on a chequered pattern. */
export function HyperbolicMotions() {
  const [k, setK] = useState<Type>("turn");
  const [t, setT] = useState(0.4);
  const [q, setQ] = useState<C>(c(1.2, 1));
  // normal forms: turn about i, limit rotation about the ideal point 0, translation with the axis from -1 to 1
  const move = (z: C, u: number): C => {
    if (k === "turn") { const h = u / 2; return over(plus(by(z, Math.cos(h)), c(Math.sin(h))), plus(by(z, -Math.sin(h)), c(Math.cos(h)))); }
    if (k === "limit") return over(z, plus(by(z, -u), c(1)));
    const h = u / 2;
    return over(plus(by(z, Math.cosh(h)), c(Math.sinh(h))), plus(by(z, Math.sinh(h)), c(Math.cosh(h))));
  };
  // coordinates (u along the orbits, v across them)
  const at = (u: number, v: number): C => {
    if (k === "turn") return move(c(0, Math.exp(v)), u);
    if (k === "limit") return move(c(0, Math.exp(v)), u);
    const w = polar(1, Math.PI / 2 - Math.atan(Math.sinh(v)));
    const z = over(minus(w, c(1)), plus(w, c(1)));
    return move(plus(c(0), z), u);
  };
  const cells: [number, number, number, number][] = [];
  const n = 12;
  if (k === "turn") for (let i = 0; i < n; i++) for (let j = 0; j < 6; j++) { if ((i + j) % 2 === 0) cells.push([(i * 2 * Math.PI) / n, ((i + 1) * 2 * Math.PI) / n, j * 0.45, (j + 1) * 0.45]); }
  if (k !== "turn") for (let i = -9; i < 9; i++) for (let j = -5; j < 5; j++) { if ((i + j + 40) % 2 === 0) cells.push([i * 0.5, (i + 1) * 0.5, j * 0.45, (j + 1) * 0.45]); }
  const edge = ([u0, u1, v0, v1]: [number, number, number, number], shift: number) => [
    ...sample((x) => at(x + shift, v0), u0, u1, 24), ...sample((x) => at(u1 + shift, x), v0, v1, 8), ...sample((x) => at(x + shift, v1), u1, u0, 24), ...sample((x) => at(u0 + shift, x), v1, v0, 8)];
  const w = move(q, t);
  const dist = Math.acosh(1 + abs(minus(q, w)) ** 2 / (2 * q.y * w.y));
  return (
    <Viz label="three kinds of motion">
      <Controls>
        <Choice label="type" options={(Object.keys(TYPES) as Type[]).map((v) => ({ value: v, label: TYPES[v] }))} value={k} onChange={setK} />
        <Stepper label={k === "turn" ? "angle" : k === "limit" ? "parameter" : "length δ"} value={t} min={-3.2} max={3.2} step={0.1} onChange={setT} format={(v) => (k === "turn" ? `${fmt((v * 180) / Math.PI, 0)}°` : fmt(v, 1))} />
      </Controls>
      <Stage xmin={-3} xmax={3} ymin={-0.3} ymax={4} width={540} label="A chequered pattern moved by a hyperbolic motion" grid={false}>
        {(s) => (
          <>
            {cells.map((cell, j) => <Curve key={j} pts={edge(cell, t)} s={s} closed fill="currentColor" cls={j % 5 === 0 ? "tone-c" : "tone-a"} width={0.8} reach={3} />)}
            <Curve pts={[c(-3, 0), c(3, 0)]} s={s} width={2.5} />
            <Curve pts={sample((u) => move(q, k === "limit" ? Math.tan(u) : u), k === "turn" ? 0 : k === "limit" ? -1.57 : -12, k === "turn" ? 2 * Math.PI : k === "limit" ? 1.57 : 12, 400)} s={s} cls="tone-b" width={2.5} />
            {k === "shift" ? <Curve pts={sample((u) => polar(1, u), 0, Math.PI, 100)} s={s} width={3} /> : null}
            {k === "turn" ? <Dot p={I} s={s} name="i" /> : null}
            {k === "limit" ? <Dot p={c(0)} s={s} /> : null}
            <Dot p={w} s={s} name="z′" />
            <Handle p={q} s={s} name="z" onMove={(z) => setQ(c(z.x, Math.max(0.1, z.y)))} />
          </>
        )}
      </Stage>
      <Readout>
        Tiles in the same row are congruent. z moves on the green curve, {k === "turn" ? "an h-circle about i" : k === "limit" ? "a horocycle at the ideal point 0" : "an equidistant curve of the black axis"}. H(z, z′) = {fmt(dist, 3)}{k === "shift" ? `; points of the axis are moved by exactly ${fmt(Math.abs(t), 2)}, all others by more` : ""}.
      </Readout>
    </Viz>
  );
}
