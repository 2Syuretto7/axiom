"use client";

import { useMemo, useState } from "react";
import { abs, by, type C, c, conj, Curve, minus, over, Pair, polar, sqrt, times } from "./complex";
import { Circ, Dot, type GeoScale, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

const SHAPES = { square: "small square", offset: "disc off the centre", star: "star", bean: "bean" };
type Shape = keyof typeof SHAPES;
const RAYS = 720;
const SUB = 40;
const reach = (k: Shape, t: number): number => {
  if (k === "square") return 0.42 / Math.max(Math.abs(Math.cos(t)), Math.abs(Math.sin(t)));
  if (k === "star") return 0.5 + 0.28 * Math.cos(5 * t);
  if (k === "bean") return 0.52 + 0.3 * Math.cos(t) - 0.16 * Math.cos(2 * t);
  const b = 0.35;
  return b * Math.cos(t) + Math.sqrt(0.36 - (b * Math.sin(t)) ** 2);
};
const flip = (a: C, z: C) => over(minus(a, z), minus(c(1), times(conj(a), z)));
type State = { lines: C[][]; radius: number; at: C; stretch: number };
/** One step: open the region at its boundary point nearest to 0, along every ray by continuity. */
const open = (s: State): State => {
  const a = by(s.at, 1 + 1e-5);
  const b = sqrt(a);
  const lines = s.lines.map((l) => {
    let last = b;
    return l.map((z) => {
      let w = sqrt(flip(a, z));
      if (w.x * last.x + w.y * last.y < 0) w = by(w, -1);
      last = w;
      return flip(b, w);
    });
  });
  const turn = lines[0][1];
  const u = polar(1, -Math.atan2(turn.y, turn.x));
  return measure(lines.map((l) => l.map((z) => times(u, z))), (s.stretch * (1 + abs(a))) / (2 * Math.sqrt(abs(a))));
};
const measure = (lines: C[][], stretch: number): State => {
  const ends = lines.map((l) => l[l.length - 1]);
  const at = ends.reduce((m, z) => (abs(z) < abs(m) ? z : m));
  return { lines, radius: abs(at), at, stretch };
};
/** Koebe's construction of the Riemann map: root after root at the nearest boundary point. */
export function KoebeSteps() {
  const [k, setK] = useState<Shape>("offset");
  const [n, setN] = useState(4);
  const states = useMemo(() => {
    const start = Array.from({ length: RAYS }, (_, j) => {
      const t = (2 * Math.PI * j) / RAYS;
      return Array.from({ length: SUB + 1 }, (_, i) => polar((reach(k, t) * (i === 0 ? 1e-4 : i)) / SUB, t));
    });
    const list = [measure(start, 1)];
    for (let i = 0; i < 40; i++) list.push(open(list[i]));
    return list;
  }, [k]);
  const s0 = states[0];
  const s = states[n];
  const draw = (st: State, scale: GeoScale) => (
    <>
      <Circ c={c(0)} r={1} s={scale} width={1.5} />
      <Curve pts={st.lines.map((l) => l[SUB])} s={scale} cls="tone-a" width={2.5} fill="currentColor" closed />
      {Array.from({ length: 24 }, (_, j) => <Curve key={j} pts={st.lines[(j * RAYS) / 24]} s={scale} cls="tone-b" width={1} />)}
      {[10, 20, 30].map((i) => <Curve key={`c${i}`} pts={st.lines.map((l) => l[i])} s={scale} cls="tone-b" width={1} closed />)}
      <Circ c={c(0)} r={st.radius} s={scale} width={1} />
      <Dot p={st.at} s={scale} name="α" cls="tone-c" />
    </>
  );
  return (
    <Viz label="Koebe's steps to the disc">
      <Controls>
        <Choice label="region Ω₀" options={(Object.keys(SHAPES) as Shape[]).map((v) => ({ value: v, label: SHAPES[v] }))} value={k} onChange={(v) => { setK(v); }} />
        <Stepper label="steps" value={n} min={0} max={40} step={1} onChange={setN} />
      </Controls>
      <Pair names={["Ω₀", `after ${n} step${n === 1 ? "" : "s"}`]}
        left={<Stage xmin={-1.1} xmax={1.1} ymin={-1.1} ymax={1.1} label="The region at the start" grid={false}>{(z) => draw(s0, z)}</Stage>}
        right={<Stage xmin={-1.1} xmax={1.1} ymin={-1.1} ymax={1.1} label="Its image after the steps" grid={false}>{(z) => draw(s, z)}</Stage>} />
      <Readout>
        Inner radius: {fmt(s0.radius, 3)} at the start, {fmt(s.radius, 3)} now. Stretching at 0 so far: {fmt(s.stretch, 4)}. The next step opens the region at the red point α and multiplies the stretching by {fmt((1 + s.radius) / (2 * Math.sqrt(s.radius)), 4)}.
      </Readout>
    </Viz>
  );
}
