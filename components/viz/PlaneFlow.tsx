"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { pts, rk2, type Pt } from "./ode";
import { SYSTEMS } from "./planeSystems";

/** A planar vector field: its direction arrows, a family of phase curves, its equilibria, and one phase curve from a starting point chosen with the steppers, followed forward in time. The systems, with their sources in the books, are listed in planeSystems.ts and chosen by `data-system`. */
export function PlaneFlow({ system = "lotka" }: { system?: string }) {
  const S = SYSTEMS[system] ?? SYSTEMS.lotka;
  const [p, setP] = useState(S.param?.start ?? 0);
  const [x0, setX0] = useState(S.start[0]);
  const [y0, setY0] = useState(S.start[1]);
  const F = (q: Pt) => S.F(q[0], q[1], p);
  const [xmin, xmax, ymin, ymax] = S.window;
  const w = xmax - xmin;
  const hgt = ymax - ymin;
  const box = 20 * Math.max(w, hgt, Math.abs(xmin), Math.abs(xmax), Math.abs(ymin), Math.abs(ymax));
  const T = S.T ?? 10;
  const n = S.steps ?? 1000;
  const h = T / n;
  // The family of phase curves through the seed points, both ways in time.
  const seeds: Pt[] = S.seeds ? S.seeds(p) : [];
  if (!S.seeds)
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) seeds.push([xmin + ((i + 0.5) * w) / 4, ymin + ((j + 0.5) * hgt) / 4]);
  const family = seeds.map((s) => [...rk2(F, s, -h, S.backward === false ? 0 : n, box).reverse(), ...rk2(F, s, h, n, box).slice(1)]);
  const main = rk2(F, [x0, y0], h, n, box);
  const end = main[main.length - 1];
  const eqs = S.equilibria ? S.equilibria(p) : [];
  // Arrows: a 14 by 14 grid of short segments in the direction of the field.
  const arrows: { a: Pt; d: Pt }[] = [];
  for (let i = 0; i < 14; i++)
    for (let j = 0; j < 14; j++) {
      const a: Pt = [xmin + ((i + 0.5) * w) / 14, ymin + ((j + 0.5) * hgt) / 14];
      const v = F(a);
      const len = Math.hypot(v[0] / w, v[1] / hgt);
      if (len > 1e-12) arrows.push({ a, d: [v[0] / len, v[1] / len] });
    }
  const unit = 0.022;
  const leftAt = main.length < n + 1 ? (main.length - 1) * h : null;
  return (
    <Viz label={S.label}>
      <Controls>
        {S.param ? <Stepper label={S.param.name} value={p} min={S.param.min} max={S.param.max} step={S.param.step} onChange={setP} format={(v) => fmt(v, 3)} /> : null}
        <Stepper label="x(0)" value={x0} min={xmin} max={xmax} step={S.startStep ?? w / 20} onChange={setX0} format={(v) => fmt(v, 2)} />
        <Stepper label="y(0)" value={y0} min={ymin} max={ymax} step={S.startStep ?? hgt / 20} onChange={setY0} format={(v) => fmt(v, 2)} />
      </Controls>
      <Plot xmin={xmin} xmax={xmax} ymin={ymin} ymax={ymax} width={420} height={Math.round((420 * hgt) / w) > 460 ? 460 : Math.max(260, Math.round((420 * hgt) / w))} label={`Phase portrait of ${S.formula(p)}, with the phase curve from (${fmt(x0, 2)}, ${fmt(y0, 2)}) picked out.`}>
        {(s) => (
          <>
            {arrows.map(({ a, d }, i) => {
              const bx = a[0] + d[0] * unit * w;
              const by = a[1] + d[1] * unit * hgt;
              return <line key={`a${i}`} x1={s.x(a[0] - d[0] * unit * w)} y1={s.y(a[1] - d[1] * unit * hgt)} x2={s.x(bx)} y2={s.y(by)} stroke="currentColor" opacity={0.35} />;
            })}
            {arrows.map(({ a, d }, i) => (
              <circle key={`h${i}`} cx={s.x(a[0] + d[0] * unit * w)} cy={s.y(a[1] + d[1] * unit * hgt)} r={1.4} fill="currentColor" opacity={0.5} />
            ))}
            {family.map((c, i) => (
              <polyline key={`f${i}`} points={pts(c, s)} fill="none" stroke="var(--link)" opacity={0.45} />
            ))}
            {S.extra ? S.extra(p, s) : null}
            <polyline points={pts(main, s)} fill="none" stroke="var(--success)" strokeWidth={2.2} />
            <circle cx={s.x(x0)} cy={s.y(y0)} r={4} fill="var(--success)" />
            {eqs.map(([ex, ey], i) => (
              <circle key={`e${i}`} cx={s.x(ex)} cy={s.y(ey)} r={4.5} fill="var(--canvas)" stroke="currentColor" strokeWidth={1.6} />
            ))}
          </>
        )}
      </Plot>
      <Readout>
        {S.formula(p)}. {eqs.length ? `Equilibria: ${eqs.map(([a, b]) => `(${fmt(a, 3)}, ${fmt(b, 3)})`).join(", ")}. ` : ""}
        {leftAt !== null ? `The phase curve from (${fmt(x0, 2)}, ${fmt(y0, 2)}) runs far out of the picture by about t = ${fmt(leftAt, 2)}. ` : `After time ${fmt(T, 1)} the phase point from (${fmt(x0, 2)}, ${fmt(y0, 2)}) is at (${fmt(end[0], 3)}, ${fmt(end[1], 3)}). `}
        {S.note ? S.note(p, [x0, y0], main) : ""}
      </Readout>
    </Viz>
  );
}
