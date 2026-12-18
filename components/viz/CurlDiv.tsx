"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { FieldArrows, type V2 } from "./field";

type Key = "shear" | "rot" | "src" | "book" | "flow" | "vortex" | "wave";
const FIELDS: Record<Key, { name: string; F: V2 }> = {
  shear: { name: "⟨y, 0⟩ (shear)", F: (_x, y) => [y, 0] },
  rot: { name: "⟨−y, x⟩ (rotation)", F: (x, y) => [-y, x] },
  src: { name: "⟨x, y⟩ (source)", F: (x, y) => [x, y] },
  book: { name: "⟨x²y, y − xy²⟩", F: (x, y) => [x * x * y, y - x * y * y] },
  flow: { name: "⟨−xy, y⟩", F: (x, y) => [-x * y, y] },
  vortex: { name: "⟨−y, x⟩/(x² + y²) (whirlpool)", F: (x, y) => { const r2 = x * x + y * y; return r2 < 1e-6 ? [NaN, NaN] : [-y / r2, x / r2]; } },
  wave: { name: "⟨sin y, cos x⟩", F: (x, y) => [Math.sin(y), Math.cos(x)] },
};
const BOX: [number, number, number, number] = [-3, 3, -3, 3];

function partials(F: V2, x: number, y: number) {
  const h = 1e-4;
  const [p1, q1] = F(x + h, y), [p0, q0] = F(x - h, y), [p3, q3] = F(x, y + h), [p2, q2] = F(x, y - h);
  return { Px: (p1 - p0) / (2 * h), Qx: (q1 - q0) / (2 * h), Py: (p3 - p2) / (2 * h), Qy: (q3 - q2) / (2 * h) };
}

/** Curl and divergence as limits: circulation and outward flux round a small circle, divided by its area, against Q_x − P_y and P_x + Q_y at the centre. */
export function CurlDiv() {
  const [key, setKey] = useState<Key>("shear");
  const [px, setPx] = useState(1);
  const [py, setPy] = useState(1);
  const [a, setA] = useState(0.8);
  const [shade, setShade] = useState("curl");
  const D = FIELDS[key];
  const d = partials(D.F, px, py);
  const curl = d.Qx - d.Py;
  const div = d.Px + d.Qy;
  const M = 720;
  let circ = 0, flux = 0;
  const segs: { x0: number; y0: number; x1: number; y1: number; t: number }[] = [];
  for (let k = 0; k < M; k++) {
    const t0 = (2 * Math.PI * k) / M, t1 = (2 * Math.PI * (k + 1)) / M, tm = (t0 + t1) / 2;
    const x = px + a * Math.cos(tm), y = py + a * Math.sin(tm);
    const [u, v] = D.F(x, y);
    const dx = a * (Math.cos(t1) - Math.cos(t0)), dy = a * (Math.sin(t1) - Math.sin(t0));
    if (Number.isFinite(u) && Number.isFinite(v)) {
      circ += u * dx + v * dy;
      flux += u * dy - v * dx;
    }
    if (k % 12 === 0) segs.push({ x0: px + a * Math.cos(t0), y0: py + a * Math.sin(t0), x1: px + a * Math.cos(t0 + (24 * Math.PI) / M), y1: py + a * Math.sin(t0 + (24 * Math.PI) / M), t: shade === "div" ? u * Math.cos(tm) + v * Math.sin(tm) : -u * Math.sin(tm) + v * Math.cos(tm) });
  }
  const area = Math.PI * a * a;
  const g = 24, cell = (BOX[1] - BOX[0]) / g;
  const heat: { x: number; y: number; v: number }[] = [];
  if (shade !== "none")
    for (let i = 0; i < g; i++)
      for (let j = 0; j < g; j++) {
        const x = BOX[0] + (i + 0.5) * cell, y = BOX[2] + (j + 0.5) * cell;
        const q = partials(D.F, x, y);
        const v = shade === "curl" ? q.Qx - q.Py : q.Px + q.Qy;
        if (Number.isFinite(v)) heat.push({ x, y, v });
      }
  const hmax = Math.max(1e-9, ...heat.map((h) => Math.abs(h.v)));
  const tmax = Math.max(1e-9, ...segs.map((s) => Math.abs(s.t)));
  return (
    <Viz label="Curl and divergence at a point">
      <Controls>
        <Choice label="field F" value={key} onChange={(v) => setKey(v as Key)} options={(Object.keys(FIELDS) as Key[]).map((k) => ({ value: k, label: FIELDS[k].name }))} />
        <Choice label="shade by" value={shade} onChange={setShade} options={[{ value: "curl", label: "curl (Q_x − P_y)" }, { value: "div", label: "divergence (P_x + Q_y)" }, { value: "none", label: "nothing" }]} />
        <Stepper label="centre x" value={px} min={-2.5} max={2.5} step={0.25} onChange={setPx} format={(t) => fmt(t, 2)} />
        <Stepper label="centre y" value={py} min={-2.5} max={2.5} step={0.25} onChange={setPy} format={(t) => fmt(t, 2)} />
        <Stepper label="radius a" value={a} min={0.05} max={1.5} step={0.05} onChange={setA} format={(t) => fmt(t, 2)} />
      </Controls>
      <p className="mono-line">
        circulation ÷ area = {fmt(circ / area, 4)}; curl at the centre Q_x − P_y = <span className="hot">{Number.isFinite(curl) ? fmt(curl, 4) : "undefined"}</span>
      </p>
      <p className="mono-line">
        outward flux ÷ area = {fmt(flux / area, 4)}; divergence at the centre P_x + Q_y = <span className="hot">{Number.isFinite(div) ? fmt(div, 4) : "undefined"}</span>
      </p>
      <Plot xmin={BOX[0]} xmax={BOX[1]} ymin={BOX[2]} ymax={BOX[3]} width={400} height={400} label={`The field ${D.name}, shaded by its ${shade}, with a small circle round the chosen point.`}>
        {(s) => (
          <>
            {heat.map((h, k) => (
              <rect key={k} x={s.x(h.x - cell / 2)} y={s.y(h.y + cell / 2)} width={s.x(cell) - s.x(0)} height={s.y(0) - s.y(cell)} fill={h.v >= 0 ? "var(--link)" : "var(--error)"} fillOpacity={0.35 * Math.abs(h.v / hmax)} />
            ))}
            <FieldArrows s={s} F={D.F} box={BOX} n={14} opacity={0.45} />
            {segs.map((g2, k) => (
              <line key={k} x1={s.x(g2.x0)} y1={s.y(g2.y0)} x2={s.x(g2.x1)} y2={s.y(g2.y1)} stroke={g2.t >= 0 ? "var(--link)" : "var(--error)"} strokeWidth={2 + 3 * Math.abs(g2.t / tmax)} />
            ))}
            <circle cx={s.x(px)} cy={s.y(py)} r={3} fill="currentColor" />
          </>
        )}
      </Plot>
      <Readout>{`The thick circle is coloured by the part of F that ${shade === "div" ? "points outwards across it (blue) or inwards (red)" : "runs counterclockwise along it (blue) or clockwise (red)"}. Dividing the circulation round the circle by its area, and letting the radius shrink, gives the curl Q_x − P_y at the centre: how fast a tiny paddle wheel placed there would spin. Dividing the outward flux by the area gives the divergence P_x + Q_y. Try the shear ⟨y, 0⟩: every arrow is horizontal, yet the curl is −1, because the arrows above the centre are stronger than those below. Try the whirlpool: away from the origin it swirls round, yet its curl is zero there.`}</Readout>
    </Viz>
  );
}
