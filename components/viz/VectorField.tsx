"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { Arrow } from "./VectorSum";
import { FieldArrows, flowLine, type V2 } from "./field";
import { levelSegments, segPath } from "./surface";

type Key = "radial" | "rotation" | "vortex" | "saddle" | "grad" | "wave" | "gravity";
const FIELDS: Record<Key, { name: string; F: V2; f?: (x: number, y: number) => number; levels?: number[]; kind: string; T: number }> = {
  radial: { name: "⟨x/2, y/2⟩", F: (x, y) => [x / 2, y / 2], f: (x, y) => (x * x + y * y) / 4, levels: [0.25, 1, 2.25, 4], kind: "radial, pointing outwards; a gradient field with potential (x² + y²)/4", T: 3 },
  rotation: { name: "⟨y, −x⟩", F: (x, y) => [y, -x], kind: "rotational, clockwise; not a gradient field (P_y = 1, Q_x = −1)", T: 6.3 },
  vortex: { name: "⟨y, −x⟩/(x² + y²)", F: (x, y) => { const r2 = x * x + y * y; return r2 < 1e-9 ? [NaN, NaN] : [y / r2, -x / r2]; }, kind: "rotational, clockwise, with length 1/r: it blows up at the origin", T: 6 },
  saddle: { name: "⟨x, −y⟩", F: (x, y) => [x, -y], f: (x, y) => (x * x - y * y) / 2, levels: [-2, -1, -0.25, 0.25, 1, 2], kind: "neither radial nor rotational; a gradient field with potential (x² − y²)/2", T: 2 },
  grad: { name: "∇(x²y²) = ⟨2xy², 2x²y⟩", F: (x, y) => [2 * x * y * y, 2 * x * x * y], f: (x, y) => x * x * y * y, levels: [0.25, 1, 4], kind: "a gradient field; arrows cross the level curves of x²y² at right angles", T: 0.6 },
  wave: { name: "⟨y, sin x⟩", F: (x, y) => [y, Math.sin(x)], kind: "neither radial nor rotational, and not a gradient (P_y = 1, Q_x = cos x)", T: 6 },
  gravity: { name: "−⟨x, y⟩/(x² + y²)^(3/2)", F: (x, y) => { const r = Math.hypot(x, y); return r < 1e-6 ? [NaN, NaN] : [-x / r ** 3, -y / r ** 3]; }, f: (x, y) => -1 / Math.hypot(x, y), levels: [-2, -1, -0.6, -0.4], kind: "radial, pointing inwards with length 1/r²: planar picture of gravity, potential −1/r", T: 1.2 },
};
const BOX: [number, number, number, number] = [-3, 3, -3, 3];

/** A planar vector field drawn as arrows, with the vector at a chosen point, an optional flow line, and level curves of a potential when one exists. */
export function VectorField() {
  const [key, setKey] = useState<Key>("rotation");
  const [unit, setUnit] = useState("no");
  const [flow, setFlow] = useState("yes");
  const [px, setPx] = useState(1.5);
  const [py, setPy] = useState(1);
  const D = FIELDS[key];
  const [u, v] = D.F(px, py);
  const m = Math.hypot(u, v);
  const dot = px * u + py * v;
  const cross = px * v - py * u;
  const ok = Number.isFinite(m);
  const line = flow === "yes" && ok ? flowLine(D.F, px, py, D.T, BOX) : [];
  const show = ok ? Math.min(1.4, unit === "yes" ? 1 : m) / (unit === "yes" ? 1 : Math.max(m, 1e-9)) : 0;
  return (
    <Viz label="A vector field in the plane">
      <Controls>
        <Choice label="field F" value={key} onChange={(k) => setKey(k as Key)} options={(Object.keys(FIELDS) as Key[]).map((k) => ({ value: k, label: FIELDS[k].name }))} />
        <Choice label="normalise to unit length" value={unit} onChange={setUnit} options={[{ value: "no", label: "no" }, { value: "yes", label: "yes" }]} />
        <Choice label="flow line" value={flow} onChange={setFlow} options={[{ value: "yes", label: "show" }, { value: "no", label: "hide" }]} />
        <Stepper label="point x" value={px} min={-2.5} max={2.5} step={0.25} onChange={setPx} format={(t) => fmt(t, 2)} />
        <Stepper label="point y" value={py} min={-2.5} max={2.5} step={0.25} onChange={setPy} format={(t) => fmt(t, 2)} />
      </Controls>
      <p className="mono-line">
        {ok ? (
          <>
            F({fmt(px, 2)}, {fmt(py, 2)}) = ⟨<span className="hot">{fmt(u, 3)}</span>, <span className="hot">{fmt(v, 3)}</span>⟩, length {fmt(m, 3)}; F · ⟨x, y⟩ = {fmt(dot, 3)}, and the turning part x Q − y P = {fmt(cross, 3)}
          </>
        ) : (
          <>F is not defined at the origin.</>
        )}
      </p>
      <p className="mono-line">{D.kind}</p>
      <Plot xmin={BOX[0]} xmax={BOX[1]} ymin={BOX[2]} ymax={BOX[3]} width={400} height={400} label={`Arrows of the vector field ${D.name} on a grid, with a flow line through the chosen point.`}>
        {(s) => (
          <>
            {D.f && D.levels && D.levels.map((c, i) => <path key={i} d={segPath(levelSegments(D.f!, BOX[0], BOX[1], BOX[2], BOX[3], c, 80), s)} fill="none" stroke="var(--link)" strokeWidth={1} opacity={0.5} strokeDasharray="3 3" />)}
            <FieldArrows s={s} F={D.F} box={BOX} n={14} unit={unit === "yes"} />
            {line.length > 1 && <path d={"M" + line.map(([a, b]) => `${s.x(a)},${s.y(b)}`).join("L")} fill="none" stroke="var(--link)" strokeWidth={2.2} />}
            {ok && <Arrow s={s} x0={px} y0={py} x1={px + u * show} y1={py + v * show} color="var(--error)" width={2.6} />}
            <circle cx={s.x(px)} cy={s.y(py)} r={3.5} fill="var(--error)" />
          </>
        )}
      </Plot>
      <Readout>{`A vector field attaches an arrow F(x, y) = ⟨P, Q⟩ to every point. The grid shows a sample, scaled so the picture stays readable; the red arrow is the true vector at the chosen point (capped in length if it is very long). For a radial field F · ⟨x, y⟩ carries everything and the turning part x Q − y P is zero; for a rotational field it is the other way round. The blue curve is a flow line: a path whose velocity at every moment is the arrow where it stands. When F is a gradient field, the dashed curves are level curves of the potential, and the arrows cross them at right angles. Normalising keeps only the directions.`}</Readout>
    </Viz>
  );
}
