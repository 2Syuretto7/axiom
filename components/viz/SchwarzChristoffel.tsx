"use client";

import { useMemo, useState } from "react";
import { abs, by, type C, c, Curve, minus, Pair, plus, polar, pow, sample, times } from "./complex";
import { Dot, Handle, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

type Preset = { name: string; at: number[]; bend: number[]; close: boolean };
const PRESETS: Record<string, Preset> = {
  triangle: { name: "triangle", at: [-1, 1], bend: [2 / 3, 2 / 3], close: true },
  rectangle: { name: "rectangle", at: [-2, -1, 1, 2], bend: [0.5, 0.5, 0.5, 0.5], close: true },
  pentagon: { name: "pentagon", at: [-2.4, -1, 0, 1, 2.4], bend: [0.4, 0.4, 0.4, 0.4, 0.4], close: true },
  ell: { name: "L-shape", at: [-2.2, -1.6, -0.2, 0.9, 1.7, 2.3], bend: [0.5, 0.5, 0.5, -0.5, 0.5, 0.5], close: true },
};
const XB = 3.2;
/** Nodes and weights of tanh-sinh quadrature on (0, 1), with the distances to both ends. */
const NODES = Array.from({ length: 81 }, (_, j) => {
  const t = (j - 40) * 0.09;
  const s = (Math.PI / 2) * Math.sinh(t);
  const left = 1 / (1 + Math.exp(-2 * s));
  return { left, right: 1 / (1 + Math.exp(2 * s)), w: (0.09 * (Math.PI / 2) * Math.cosh(t)) / (2 * Math.cosh(s) ** 2) };
});
/** The Schwarz–Christoffel integral of the half-plane for movable points A_k. */
export function SchwarzChristoffel() {
  const [k, setK] = useState("rectangle");
  const [at, setAt] = useState(PRESETS.rectangle.at);
  const [bend, setBend] = useState(PRESETS.rectangle.bend);
  const [pick, setPick] = useState(0);
  const n = at.length;
  const sum = bend.reduce((s, b) => s + b, 0);
  const data = useMemo(() => {
    const derivative = (z: C) => at.reduce((p, a, j) => times(p, pow(c(z.x - a, Math.max(z.y, 1e-12)), -bend[j])), c(1));
    // corners along the real axis, with the exact distances to the two neighbouring singular points
    const corners = [c(0)];
    for (let j = 0; j < n - 1; j++) {
      const l = at[j + 1] - at[j];
      let len = 0;
      for (const { left, right, w } of NODES) {
        let v = 1;
        at.forEach((a, m) => { v *= (m === j ? l * left : m === j + 1 ? l * right : Math.abs(at[j] + l * left - a)) ** -bend[m]; });
        len += v * w * l;
      }
      const turn = -Math.PI * bend.slice(j + 1).reduce((s, b) => s + b, 0);
      corners.push(plus(corners[j], polar(len, turn)));
    }
    // the point at infinity: integrate 1/x from A_n
    let tail = 0;
    for (const { left, right, w } of NODES) {
      const x = at[n - 1] + left / right;
      let v = 1;
      at.forEach((a, m) => { v *= (m === n - 1 ? left / right : x - a) ** -bend[m]; });
      if (Number.isFinite(v)) tail += (v * w) / (right * right);
    }
    const far = plus(corners[n - 1], c(Math.min(tail, 40)));
    // net: start above A_1 and add small pieces
    const piece = (p: C, q: C) => {
      const d = minus(q, p);
      const g = 0.5 / Math.sqrt(3);
      return by(times(d, plus(derivative(plus(p, by(d, 0.5 - g))), derivative(plus(p, by(d, 0.5 + g))))), 0.5);
    };
    const line = (pts: C[], start: C) => { const out = [start]; for (let i = 1; i < pts.length; i++) out.push(plus(out[i - 1], piece(pts[i - 1], pts[i]))); return out; };
    const h0 = 0.02;
    const first = sample((u) => c(at[0], h0 * u ** 8), 0, 1, 80);
    const base = line(first, corners[0]).pop() as C;
    const xs = Array.from({ length: 33 }, (_, i) => -XB + (i * XB) / 16);
    const heights = [h0, 0.2, 0.4, 0.6, 0.8, 1.2, 1.6, 2, 2.6, 3.4];
    const rise = line(sample((u) => c(at[0], h0 * (3.4 / h0) ** u), 0, 1, 200), base);
    const level = heights.map((y) => {
      const start = rise[Math.round((200 * Math.log(y / h0)) / Math.log(3.4 / h0))];
      const right = sample((x) => c(x, y), at[0], XB + 3, 500);
      const left = sample((x) => c(x, y), at[0], -XB - 3, 500);
      return [...line(left, start).reverse(), ...line(right, start).slice(1)];
    });
    const verticals = xs.map((x) => {
      const m = Math.round(((x + XB + 3) / (at[0] + XB + 3)) * 500);
      const start = x <= at[0] ? level[0][Math.min(500, m)] : level[0][500 + Math.round(((x - at[0]) / (XB + 3 - at[0])) * 500)];
      return line(sample((u) => c(x, h0 * (3.4 / h0) ** u), 0, 1, 120), start);
    });
    const outline = sum > 1.98 ? corners : [...corners, far];
    return { corners, far, level, verticals, outline, heights, xs };
  }, [at, bend, n, sum]);
  const all = [...data.outline];
  const [x0, x1] = [Math.min(...all.map((p) => p.x)), Math.max(...all.map((p) => p.x))];
  const [y0, y1] = [Math.min(...all.map((p) => p.y)), Math.max(...all.map((p) => p.y))];
  const size = Math.max(x1 - x0, y1 - y0) * 1.25;
  const fit = (p: C) => c(((p.x - (x0 + x1) / 2) * 2) / size, ((p.y - (y0 + y1) / 2) * 2) / size);
  const load = (v: string) => { setK(v); setAt(PRESETS[v].at); setBend(PRESETS[v].bend); setPick(0); };
  const shift = (j: number) => (p: C) => { const lo = j === 0 ? -3 : at[j - 1] + 0.1; const hi = j === n - 1 ? 3 : at[j + 1] - 0.1; setAt(at.map((a, m) => (m === j ? Math.min(hi, Math.max(lo, p.x)) : a))); };
  const change = (v: number) => { const next = bend.map((b, j) => (j === pick ? v : b)); const total = next.reduce((s, b) => s + b, 0); if (total > 1.05 && total < 2.0001) setBend(next); };
  const sides = data.corners.slice(1).map((p, j) => abs(minus(p, data.corners[j])));
  return (
    <Viz label="a machine for polygons">
      <Controls>
        <Choice label="start with" options={Object.keys(PRESETS).map((v) => ({ value: v, label: PRESETS[v].name }))} value={k} onChange={load} />
        <Stepper label="corner k" value={pick + 1} min={1} max={n} step={1} onChange={(v) => setPick(v - 1)} />
        <Stepper label="exponent β of this corner" value={bend[pick]} min={-0.9} max={0.9} step={0.05} onChange={change} format={(v) => fmt(v, 2)} />
      </Controls>
      <Pair names={["z", "S(z)"]}
        left={<Stage xmin={-XB} xmax={XB} ymin={-0.6} ymax={3.4} label="The upper half-plane with the points A" grid={false}>{(s) => <>{data.heights.slice(1).map((y) => <Curve key={y} pts={[c(-XB, y), c(XB, y)]} s={s} cls="tone-a" width={1} />)}{data.xs.map((x) => <Curve key={`x${x}`} pts={[c(x, 0), c(x, 3.4)]} s={s} cls="tone-a" width={1} />)}<Curve pts={[c(-XB), c(XB)]} s={s} width={3} />{at.map((a, j) => <Handle key={j} p={c(a)} s={s} name={`A${"₁₂₃₄₅₆"[j]}`} onMove={shift(j)} />)}</>}</Stage>}
        right={<Stage xmin={-1.1} xmax={1.1} ymin={-1.1} ymax={1.1} label="The polygon" grid={false}>{(s) => <>{[...data.level.slice(1), ...data.verticals].map((p, j) => <Curve key={j} pts={p.map(fit)} s={s} cls="tone-a" width={1} />)}<Curve pts={data.outline.map(fit)} s={s} width={3} closed />{data.corners.map((p, j) => <Dot key={`c${j}`} p={fit(p)} s={s} name={`a${"₁₂₃₄₅₆"[j]}`} cls={j === pick ? "tone-c" : ""} />)}<Dot p={fit(data.far)} s={s} name="S(∞)" cls="tone-b" /></>}</Stage>} />
      <Readout>
        Inner angles: {bend.map((b) => `${Math.round((1 - b) * 180)}°`).join(", ")}{sum < 1.98 ? `, and ${Math.round((sum - 1) * 180)}° at S(∞)` : ""}. Sum of the β: {fmt(sum, 2)}. Sides from a₁ on: {sides.map((v) => fmt(v / sides[0], 2)).join(" : ")}. The angles depend only on the β, the sides on the points A.
      </Readout>
    </Viz>
  );
}
