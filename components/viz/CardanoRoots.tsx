"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { polyString } from "./poly";

const m = (n: number) => String(n).replace("-", "−");
type C = [number, number];
const turn = ([a, b]: C, k: number): C => [a * Math.cos((2 * Math.PI * k) / 3) - b * Math.sin((2 * Math.PI * k) / 3), a * Math.sin((2 * Math.PI * k) / 3) + b * Math.cos((2 * Math.PI * k) / 3)];
const cplx = ([a, b]: C) => (Math.abs(b) < 1e-9 ? fmt(a, 3) : `${fmt(a, 3)} ${b < 0 ? "−" : "+"} ${fmt(Math.abs(b), 3)}i`);

/** Cardano's formula: the three values of u, their partners v = −p/3u, and the roots u + v of x³ + px + q. */
export function CardanoRoots({ start }: { start?: string }) {
  const [p, setP] = useState(start === "three" ? -6 : 3);
  const [q, setQ] = useState(2);
  const E = (q * q) / 4 + (p * p * p) / 27;
  let u: C;
  let v: C;
  if (E >= 0) {
    const s = Math.sqrt(E);
    const big = Math.cbrt(q > 0 ? -q / 2 - s : -q / 2 + s);
    u = [big, 0];
    v = [big === 0 ? 0 : -p / (3 * big), 0];
  } else {
    const r = Math.sqrt(-p / 3);
    const t = Math.atan2(Math.sqrt(-E), -q / 2) / 3;
    u = [r * Math.cos(t), r * Math.sin(t)];
    v = [u[0], -u[1]];
  }
  const us = [0, 1, 2].map((k) => turn(u, k));
  const vs = [0, 1, 2].map((k) => turn(v, -k));
  const roots = us.map((a, k): C => [a[0] + vs[k][0], a[1] + vs[k][1]]);
  const D = -4 * p ** 3 - 27 * q * q;
  const colour = ["var(--link)", "var(--success)", "var(--error)"];
  return (
    <Viz label="Cardano's formula in the plane">
      <Controls>
        <Stepper label="p" value={p} min={-9} max={6} onChange={setP} format={m} />
        <Stepper label="q" value={q} min={-9} max={9} onChange={setQ} format={m} />
      </Controls>
      <Plot xmin={-5} xmax={5} ymin={-3.4} ymax={3.4} width={500} height={350} label="cube roots u and v and the roots u + v">
        {(s) => (
          <>
            {E < 0 ? <circle cx={s.x(0)} cy={s.y(0)} r={(s.x(2 * Math.sqrt(-p / 3)) - s.x(0)).toFixed(2)} fill="none" stroke="currentColor" strokeDasharray="4 5" opacity={0.5} /> : null}
            {us.map((a, k) => (
              <g key={k} stroke={colour[k]} fill="none">
                <polyline points={[[0, 0] as C, a, roots[k], vs[k], [0, 0] as C].map((c) => `${s.x(c[0]).toFixed(2)},${s.y(c[1]).toFixed(2)}`).join(" ")} strokeOpacity={0.55} />
                <circle cx={s.x(a[0]).toFixed(2)} cy={s.y(a[1]).toFixed(2)} r={4} fill={colour[k]} />
                <circle cx={s.x(vs[k][0]).toFixed(2)} cy={s.y(vs[k][1]).toFixed(2)} r={4} strokeWidth={1.6} />
                <circle cx={s.x(roots[k][0]).toFixed(2)} cy={s.y(roots[k][1]).toFixed(2)} r={7} strokeWidth={2.4} />
              </g>
            ))}
          </>
        )}
      </Plot>
      <Readout>
        {polyString([q, p, 0, 1])}, D = {m(D)}. Full dots: the three cube roots u. Small circles: v with uv = −p/3. Large circles: the roots u + v = {roots.map(cplx).join(", ")}.{" "}
        {D > 0
          ? "D > 0: u is not real and v is its conjugate. All sums are real. The roots are the shadows of three points on the dashed circle, a third of a turn apart."
          : D < 0
            ? "D < 0: one pair u, v is real and gives the real root. The other two sums are conjugate."
            : "D = 0: two roots coincide."}
      </Readout>
    </Viz>
  );
}
