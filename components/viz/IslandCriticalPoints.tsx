"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot } from "./plot";
import { contour } from "./ode";

const R = 3;
const K = 0.15;

/** A landscape made of Gaussian hills (a > 0) and hollows (a < 0) on a dome that falls away towards the shore. */
function landscape(seed: number) {
  let r = seed * 9301 + 49297;
  const rand = () => {
    r = (r * 9301 + 49297) % 233280;
    return r / 233280;
  };
  const bumps = Array.from({ length: 3 + (seed % 4) }, () => {
    const rho = 1.8 * Math.sqrt(rand());
    const ang = 2 * Math.PI * rand();
    return { cx: rho * Math.cos(ang), cy: rho * Math.sin(ang), a: rand() < 0.3 ? -0.5 - 0.5 * rand() : 0.6 + 0.8 * rand(), s: 0.45 + 0.3 * rand() };
  });
  const f = (x: number, y: number) => bumps.reduce((t, b) => t + b.a * Math.exp(-((x - b.cx) ** 2 + (y - b.cy) ** 2) / (2 * b.s * b.s)), 0) - K * (x * x + y * y);
  /** Gradient and Hessian. */
  const d = (x: number, y: number) => {
    let gx = -2 * K * x;
    let gy = -2 * K * y;
    let hxx = -2 * K;
    let hyy = -2 * K;
    let hxy = 0;
    for (const b of bumps) {
      const dx = x - b.cx;
      const dy = y - b.cy;
      const s2 = b.s * b.s;
      const e = b.a * Math.exp(-(dx * dx + dy * dy) / (2 * s2));
      gx += (-e * dx) / s2;
      gy += (-e * dy) / s2;
      hxx += (e * (dx * dx / s2 - 1)) / s2;
      hyy += (e * (dy * dy / s2 - 1)) / s2;
      hxy += (e * dx * dy) / (s2 * s2);
    }
    return { gx, gy, hxx, hyy, hxy };
  };
  return { f, d };
}

type Crit = { x: number; y: number; kind: "peak" | "pit" | "pass" };

function critical(d: ReturnType<typeof landscape>["d"]): Crit[] {
  const found: Crit[] = [];
  for (let i = 0; i <= 30; i++)
    for (let j = 0; j <= 30; j++) {
      let x = -R + (2 * R * i) / 30;
      let y = -R + (2 * R * j) / 30;
      if (x * x + y * y > R * R) continue;
      let ok = false;
      for (let it = 0; it < 40; it++) {
        const q = d(x, y);
        const det = q.hxx * q.hyy - q.hxy * q.hxy;
        if (Math.abs(det) < 1e-12) break;
        const sx = (q.hyy * q.gx - q.hxy * q.gy) / det;
        const sy = (q.hxx * q.gy - q.hxy * q.gx) / det;
        const len = Math.hypot(sx, sy);
        const damp = len > 0.3 ? 0.3 / len : 1;
        x -= damp * sx;
        y -= damp * sy;
        if (x * x + y * y > R * R) break;
        if (len < 1e-10) {
          ok = true;
          break;
        }
      }
      if (!ok) continue;
      if (found.some((c) => Math.hypot(c.x - x, c.y - y) < 1e-4)) continue;
      const q = d(x, y);
      const det = q.hxx * q.hyy - q.hxy * q.hxy;
      found.push({ x, y, kind: det < 0 ? "pass" : q.hxx < 0 ? "peak" : "pit" });
    }
  return found;
}

/** Arnold section 36.6, problem 2: on an island, a function on a disk whose gradient points inwards along the shore, the number of peaks plus the number of pits exceeds the number of passes by exactly one, because the indices of the zeros of the gradient field (+1 at peaks and pits, −1 at passes) add up to the index of the shore, which is 1. */
export function IslandCriticalPoints({ island = "1" }: Record<string, string>) {
  const [seed, setSeed] = useState(Math.min(12, Math.max(1, Number(island) || 1)));
  const { f, d } = landscape(seed);
  const crit = critical(d);
  const n = { peak: 0, pit: 0, pass: 0 };
  for (const c of crit) n[c.kind]++;
  let lo = Infinity;
  let hi = -Infinity;
  for (let i = 0; i <= 40; i++)
    for (let j = 0; j <= 40; j++) {
      const x = -R + (2 * R * i) / 40;
      const y = -R + (2 * R * j) / 40;
      if (x * x + y * y > R * R) continue;
      lo = Math.min(lo, f(x, y));
      hi = Math.max(hi, f(x, y));
    }
  const inside = (x: number, y: number) => (x * x + y * y <= R * R ? f(x, y) : NaN);
  const segs = Array.from({ length: 16 }, (_, k) => lo + ((hi - lo) * (k + 0.5)) / 16).flatMap((c) => contour(inside, [-R, R, -R, R], c, 90));
  const colour = { peak: "var(--error)", pit: "var(--link)", pass: "var(--ink)" };
  return (
    <Viz label="Peaks, pits and passes on an island">
      <Controls>
        <Stepper label="island" value={seed} min={1} max={12} onChange={setSeed} />
      </Controls>
      <Plot xmin={-3.3} xmax={3.3} ymin={-3.3} ymax={3.3} width={400} height={400} label={`Contour map of island ${seed} with its critical points.`}>
        {(s) => (
          <g>
            <circle cx={s.x(0)} cy={s.y(0)} r={s.x(R) - s.x(0)} fill="none" stroke="var(--ink)" strokeWidth={1.5} />
            <path d={segs.map(([a, b, c, e]) => `M${s.x(a).toFixed(1)} ${s.y(b).toFixed(1)}L${s.x(c).toFixed(1)} ${s.y(e).toFixed(1)}`).join("")} stroke="var(--ink)" strokeWidth={0.6} opacity={0.5} fill="none" />
            {crit.map((c, i) =>
              c.kind === "pass" ? (
                <rect key={i} x={s.x(c.x) - 4} y={s.y(c.y) - 4} width={8} height={8} fill={colour.pass} />
              ) : (
                <circle key={i} cx={s.x(c.x)} cy={s.y(c.y)} r={5} fill={colour[c.kind]} />
              ),
            )}
          </g>
        )}
      </Plot>
      <Readout>
        Red dots are peaks, blue dots pits, black squares passes; the circle is the shore, along which the ground slopes down to the sea. Peaks {n.peak} + pits {n.pit} − passes {n.pass} = {n.peak + n.pit - n.pass}.
      </Readout>
    </Viz>
  );
}
