"use client";

import { useState } from "react";
import { abs, arg, Arrow, by, type C, c, Curve, inv, levels, minus, plus, polar, sample } from "./complex";
import { type GeoScale, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

const SHAPES = { disc: "pillar", ellipse: "ellipse", plate: "plate", wing: "wing" };
type Shape = keyof typeof SHAPES;
/** Flow round an obstacle as the image of the flow round a circle, with circulation. */
export function ObstacleFlow() {
  const [k, setK] = useState<Shape>("disc");
  const [al, setAl] = useState(0);
  const [S, setS] = useState(0);
  // the circle has the centre m and the radius R, and passes through 1 for the wing
  const m = k === "wing" ? c(-0.12, 0.12) : c(0);
  const R = k === "wing" ? abs(minus(c(1), m)) : 1;
  const beta = k === "wing" ? arg(minus(c(1), m)) : 0;
  const f = (z: C) => (k === "disc" ? z : k === "ellipse" ? by(plus(by(z, 3), inv(z)), 0.5) : plus(z, inv(z)));
  const alpha = (al * Math.PI) / 180;
  const psi = (p: C) => { const z = by(minus(p, m), 1 / R); const r = abs(z); return R * (r - 1 / r) * Math.sin(arg(z) - alpha) - (S / (2 * Math.PI)) * Math.log(r); };
  const L = k === "disc" ? 2.8 : 2.6;
  const box = k === "disc" ? 2.6 : 3.6;
  const kutta = -4 * Math.PI * R * Math.sin(alpha - beta);
  const at = Array.from({ length: 41 }, (_, j) => (j - 20) * 0.3);
  const lines = (s: GeoScale) => {
    const t: GeoScale = { ...s, x: (v) => v, y: (v) => v, xmin: -L - 1.2, xmax: L + 1.2, ymin: -L - 1.2, ymax: L + 1.2 };
    // level curves are found in the plane of the circle, with coordinates kept as numbers, then mapped
    return levels((p) => (abs(minus(p, m)) < R * 0.985 ? NaN : psi(p)), at, fine(t), 130).map((d) =>
      d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => { let p = c(+x / 1000, +y / 1000); const q = minus(p, m); if (abs(q) < R) p = plus(m, by(q, R / abs(q))); const w = f(p); return `${s.x(w.x).toFixed(1)} ${s.y(w.y).toFixed(1)}`; }));
  };
  const sin0 = S / (4 * Math.PI * R);
  const stag = Math.abs(sin0) <= 1 ? [Math.asin(sin0) + alpha, Math.PI - Math.asin(sin0) + alpha].map((t) => plus(m, polar(R, t))) : [plus(m, polar(R * (Math.abs(sin0) + Math.sqrt(sin0 * sin0 - 1)), alpha + (Math.sign(S) * Math.PI) / 2))];
  return (
    <Viz label="an obstacle in a stream">
      <Controls>
        <Choice label="obstacle" options={(Object.keys(SHAPES) as Shape[]).map((v) => ({ value: v, label: SHAPES[v] }))} value={k} onChange={setK} />
        <Stepper label="direction of the stream" value={al} min={-30} max={90} step={5} onChange={setAl} format={(v) => `${v}°`} />
        <Stepper label="circulation S" value={S} min={-15} max={15} step={0.5} onChange={setS} format={(v) => fmt(v, 2)} />
        <button type="button" className="viz-button" onClick={() => setS(kutta)}>Stagnation point at the rear end</button>
        <button type="button" className="viz-button" onClick={() => setS(0)}>No circulation</button>
      </Controls>
      <Stage xmin={-box} xmax={box} ymin={-box * 0.72} ymax={box * 0.72} width={560} label="Streamlines round an obstacle" grid={false}>
        {(s) => (
          <>
            {lines(s).map((d, j) => <path key={j} d={d} fill="none" stroke="currentColor" strokeWidth={1.3} className="tone-a" />)}
            <Curve pts={sample((t) => f(plus(m, polar(R, t))), 0, 2 * Math.PI, 300)} s={s} closed fill="currentColor" width={2.5} />
            {stag.map((p, j) => <circle key={j} cx={s.x(f(p).x)} cy={s.y(f(p).y)} r={5} fill="currentColor" className="tone-c" />)}
            <Arrow a={c(-box * 0.92, -box * 0.6)} b={plus(c(-box * 0.92, -box * 0.6), polar(box * 0.2, alpha))} s={s} cls="tone-b" width={3} />
          </>
        )}
      </Stage>
      <Readout>
        The green arrow shows the stream far away. The red points are where the water stands still{k === "disc" ? "" : " in the plane of the circle, carried over"}. Circulation S = {fmt(S, 2)}, so the force across the stream is −ϱUS = {fmt(-S, 2)} ϱU{S === 0 ? ": none" : S < 0 ? ", to the left of the stream" : ", to the right of the stream"}. {Math.abs(sin0) > 1 ? "The circulation is so strong that some water goes round and round." : ""}
      </Readout>
    </Viz>
  );
}
/** The same window with a scale of 1000, so that rounding does no harm. */
const fine = (t: GeoScale): GeoScale => ({ ...t, x: (v) => v * 1000, y: (v) => v * 1000 });
