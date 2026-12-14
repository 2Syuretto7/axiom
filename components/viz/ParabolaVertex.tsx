"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt, signed } from "./plot";

/** y = a(x − h)² + k: the vertex, the axis, the roots and the range, from three numbers. */
export function ParabolaVertex() {
  const [a, setA] = useState(1);
  const [h, setH] = useState(2);
  const [k, setK] = useState(-3);
  const f = (x: number) => a * (x - h) ** 2 + k;
  const b = -2 * a * h;
  const c = a * h * h + k;
  const disc = b * b - 4 * a * c;
  const t = -k / a;
  const roots = t > 1e-12 ? [h - Math.sqrt(t), h + Math.sqrt(t)] : Math.abs(t) < 1e-12 ? [h] : [];
  const vertexForm = `y = ${a === 1 ? "" : a === -1 ? "−" : fmt(a)}(x${signed(-h)})²${k === 0 ? "" : signed(k)}`.replace("(x + 0)", "x").replace("(x − 0)", "x");
  const standard = `y = ${a === 1 ? "" : a === -1 ? "−" : fmt(a)}x²${b === 0 ? "" : `${signed(b)}x`}${c === 0 ? "" : signed(c)}`;
  return (
    <Viz>
      <Controls>
        <Stepper label="a" value={a} min={-3} max={3} step={0.5} onChange={(v) => setA(v === 0 ? (a > 0 ? -0.5 : 0.5) : v)} format={fmt} />
        <Stepper label="h" value={h} min={-5} max={5} onChange={setH} format={fmt} />
        <Stepper label="k" value={k} min={-6} max={6} onChange={setK} format={fmt} />
      </Controls>
      <p className="mono-line">
        <span className="hot">{vertexForm}</span> · {standard}
      </p>
      <Plot xmin={-7} xmax={7} ymin={-8} ymax={8} width={460} height={400} label={`Parabola ${vertexForm}, vertex (${fmt(h)}, ${fmt(k)}), ${roots.length} root${roots.length === 1 ? "" : "s"}.`}>
        {(s) => (
          <>
            <line x1={s.x(h)} x2={s.x(h)} y1={s.y(-8)} y2={s.y(8)} stroke="currentColor" strokeDasharray="4 4" opacity={0.5} />
            <path d={curve(f, -7, 7, s, 300)} fill="none" stroke="var(--link)" strokeWidth={2.5} />
            {roots.map((r) => (
              <circle key={r} cx={s.x(r)} cy={s.y(0)} r={5} fill="var(--success)" />
            ))}
            <circle cx={s.x(h)} cy={s.y(k)} r={6} fill="var(--text)" />
          </>
        )}
      </Plot>
      <p className="mono-line">
        vertex ({fmt(h)}, {fmt(k)}) · axis x = {fmt(h)} · range {a > 0 ? `[${fmt(k)}, ∞)` : `(−∞, ${fmt(k)}]`}
      </p>
      <p className="mono-line">
        discriminant {fmt(disc)} · roots: {roots.length ? roots.map((r) => fmt(r)).join(" and ") : "none"}
      </p>
      <Readout>
        {a > 0 ? "The cup opens upwards" : "The cap opens downwards"}, with its {a > 0 ? "lowest" : "highest"} point at ({fmt(h)}, {fmt(k)}).{" "}
        {roots.length === 2
          ? `The vertex is on the far side of the axis from where the curve heads, so it crosses twice, at points mirrored in x = ${fmt(h)}.`
          : roots.length === 1
            ? "The vertex sits on the axis: one root, and the discriminant is 0."
            : "The vertex is on the side the curve heads towards, so it never reaches the axis: no roots, and the discriminant is negative."}
      </Readout>
    </Viz>
  );
}
