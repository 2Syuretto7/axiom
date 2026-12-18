"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

/** Archimedes' hat-box theorem: the band of the unit sphere between two horizontal planes has the same area as the band of the circumscribed cylinder, 2π times the height. The sphere band is approximated by cone frusta, whose areas are summed. */
export function HatboxBands() {
  const [a10, setA10] = useState(-3);
  const [b10, setB10] = useState(6);
  const [n, setN] = useState(4);
  const a = Math.min(a10, b10) / 10;
  const b = Math.max(a10, b10) / 10;
  const r = (z: number) => Math.sqrt(Math.max(0, 1 - z * z));
  const zs = Array.from({ length: n + 1 }, (_, k) => a + ((b - a) * k) / n);
  let frusta = 0;
  for (let k = 0; k < n; k++) {
    const r1 = r(zs[k]);
    const r2 = r(zs[k + 1]);
    frusta += Math.PI * (r1 + r2) * Math.hypot(r1 - r2, zs[k + 1] - zs[k]);
  }
  const exact = 2 * Math.PI * (b - a);
  const poly = (sign: number) => zs.map((z) => `${sign * r(z)},${z}`);
  return (
    <Viz label="Sphere and cylinder bands">
      <Controls>
        <Stepper label="lower plane z" value={a10} min={-10} max={10} onChange={setA10} format={(v) => fmt(v / 10, 1)} />
        <Stepper label="upper plane z" value={b10} min={-10} max={10} onChange={setB10} format={(v) => fmt(v / 10, 1)} />
        <Stepper label="number of frusta" value={n} min={1} max={64} onChange={setN} />
      </Controls>
      <Plot xmin={-1.6} xmax={1.6} ymin={-1.3} ymax={1.3} width={340} height={280} label={`Side view of the unit sphere inside the cylinder of radius 1, cut by the planes z = ${fmt(a, 1)} and z = ${fmt(b, 1)}, with the sphere band approximated by ${n} cone frusta.`}>
        {(s) => {
          const pts = (sign: number) =>
            poly(sign)
              .map((p) => {
                const [x, z] = p.split(",").map(Number);
                return `${s.x(x).toFixed(1)},${s.y(z).toFixed(1)}`;
              })
              .join(" ");
          const circle = Array.from({ length: 121 }, (_, k) => {
            const t = (2 * Math.PI * k) / 120;
            return `${s.x(Math.cos(t)).toFixed(1)},${s.y(Math.sin(t)).toFixed(1)}`;
          }).join(" ");
          return (
            <>
              <rect x={s.x(-1)} y={s.y(b)} width={s.x(1) - s.x(-1)} height={s.y(a) - s.y(b)} fill="var(--link)" opacity={0.08} />
              <polyline points={circle} fill="none" stroke="currentColor" opacity={0.5} />
              <line x1={s.x(-1)} x2={s.x(-1)} y1={s.y(-1)} y2={s.y(1)} stroke="currentColor" opacity={0.5} />
              <line x1={s.x(1)} x2={s.x(1)} y1={s.y(-1)} y2={s.y(1)} stroke="currentColor" opacity={0.5} />
              <line x1={s.x(-1.5)} x2={s.x(1.5)} y1={s.y(a)} y2={s.y(a)} stroke="var(--link)" strokeDasharray="4 3" />
              <line x1={s.x(-1.5)} x2={s.x(1.5)} y1={s.y(b)} y2={s.y(b)} stroke="var(--link)" strokeDasharray="4 3" />
              <polyline points={pts(1)} fill="none" stroke="var(--error)" strokeWidth={2} />
              <polyline points={pts(-1)} fill="none" stroke="var(--error)" strokeWidth={2} />
              <line x1={s.x(1)} x2={s.x(1)} y1={s.y(a)} y2={s.y(b)} stroke="var(--link)" strokeWidth={3} />
              <line x1={s.x(-1)} x2={s.x(-1)} y1={s.y(a)} y2={s.y(b)} stroke="var(--link)" strokeWidth={3} />
            </>
          );
        }}
      </Plot>
      <p className="mono-line">
        frusta total {fmt(frusta, 5)} · sphere band 2π·{fmt(b - a, 1)} = {fmt(exact, 5)} · cylinder band {fmt(exact, 5)}
      </p>
      <Readout>
        {`Near the equator the band is wide and nearly vertical; near the poles it is narrow but slanted, and the two effects cancel exactly: a band of height h has area 2πh wherever it sits. The frusta approach that value as they multiply${n >= 16 ? `, here within ${fmt(Math.abs(exact - frusta), 5)}` : ""}.`}
      </Readout>
    </Viz>
  );
}
