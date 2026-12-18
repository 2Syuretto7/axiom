"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";
import { Arrow } from "./VectorSum";
import { grad, levelSegments, segPath, type F2 } from "./surface";

type FKey = "ellbowl" | "saddle" | "waves";
type PKey = "circle" | "line" | "lissajous" | "spiral";

const FNS: Record<FKey, { name: string; f: F2 }> = {
  ellbowl: { name: "z = 4x² + 3y²", f: (x, y) => 4 * x * x + 3 * y * y },
  saddle: { name: "z = x² − 3xy + 2y²", f: (x, y) => x * x - 3 * x * y + 2 * y * y },
  waves: { name: "z = 3 sin x cos y", f: (x, y) => 3 * Math.sin(x) * Math.cos(y) },
};

const PATHS: Record<PKey, { name: string; r: (t: number) => [number, number]; v: (t: number) => [number, number] }> = {
  circle: { name: "x = sin t, y = cos t", r: (t) => [Math.sin(t), Math.cos(t)], v: (t) => [Math.cos(t), -Math.sin(t)] },
  line: { name: "x = t − 1, y = 0.5t − 1", r: (t) => [t - 1, 0.5 * t - 1], v: () => [1, 0.5] },
  lissajous: { name: "x = 1.5 sin t, y = sin 2t", r: (t) => [1.5 * Math.sin(t), Math.sin(2 * t)], v: (t) => [1.5 * Math.cos(t), 2 * Math.cos(2 * t)] },
  spiral: { name: "x = (t/3) cos 2t, y = (t/3) sin 2t", r: (t) => [(t / 3) * Math.cos(2 * t), (t / 3) * Math.sin(2 * t)], v: (t) => [Math.cos(2 * t) / 3 - (2 * t / 3) * Math.sin(2 * t), Math.sin(2 * t) / 3 + (2 * t / 3) * Math.cos(2 * t)] },
};

/** The chain rule along a path: dz/dt = f_x x′ + f_y y′. */
export function ChainRulePath() {
  const [fk, setFk] = useState<FKey>("ellbowl");
  const [pk, setPk] = useState<PKey>("circle");
  const [t, setT] = useState(1);
  const { f, name } = FNS[fk];
  const { r, v, name: pname } = PATHS[pk];
  const T = 2 * Math.PI;
  const [x, y] = r(t);
  const [xd, yd] = v(t);
  const [fx, fy] = grad(f, x, y);
  const z = (s: number) => {
    const [a, b] = r(s);
    return f(a, b);
  };
  const dzdt = fx * xd + fy * yd;
  const numeric = (z(t + 1e-5) - z(t - 1e-5)) / 2e-5;
  let zlo = Infinity;
  let zhi = -Infinity;
  for (let i = 0; i <= 200; i++) {
    const zz = z((T * i) / 200);
    zlo = Math.min(zlo, zz);
    zhi = Math.max(zhi, zz);
  }
  const pad = 0.15 * (zhi - zlo || 1);
  const R = 2.2;
  const levels: number[] = [];
  for (let k = 1; k <= 9; k++) levels.push(zlo - pad + ((zhi - zlo + 2 * pad) * k) / 10);
  const pathD = (s: { x: (v: number) => number; y: (v: number) => number }) => {
    let d = "";
    for (let i = 0; i <= 240; i++) {
      const [a, b] = r((T * i) / 240);
      d += `${i ? "L" : "M"}${s.x(a).toFixed(1)},${s.y(b).toFixed(1)}`;
    }
    return d;
  };
  return (
    <Viz label="The chain rule along a path">
      <Controls>
        <Choice label="f" value={fk} onChange={(val) => setFk(val as FKey)} options={(Object.keys(FNS) as FKey[]).map((q) => ({ value: q, label: FNS[q].name }))} />
        <Choice label="path" value={pk} onChange={(val) => setPk(val as PKey)} options={(Object.keys(PATHS) as PKey[]).map((q) => ({ value: q, label: PATHS[q].name }))} />
        <Stepper label="t" value={t} min={0} max={6.25} step={0.125} onChange={setT} />
      </Controls>
      <p className="mono-line">
        at t = {fmt(t)}: (x, y) = ({fmt(x)}, {fmt(y)}), f<sub>x</sub> = {fmt(fx)}, f<sub>y</sub> = {fmt(fy)}, x′ = {fmt(xd)}, y′ = {fmt(yd)}
      </p>
      <p className="mono-line">
        dz/dt = f<sub>x</sub>x′ + f<sub>y</sub>y′ = ({fmt(fx * xd)}) + ({fmt(fy * yd)}) = <span className="hot">{fmt(dzdt)}</span> · difference quotient: {fmt(numeric)}
      </p>
      <Plot xmin={-R} xmax={R} ymin={-R} ymax={R} width={360} height={360} label={`Contour map of ${name} with the path ${pname}.`}>
        {(s) => (
          <>
            {levels.map((L) => (
              <path key={L} d={segPath(levelSegments(f, -R, R, -R, R, L, 80), s)} stroke="var(--link)" strokeWidth={1} opacity={0.5} fill="none" />
            ))}
            <path d={pathD(s)} stroke="var(--error)" strokeWidth={2} fill="none" opacity={0.8} />
            <Arrow s={s} x0={x} y0={y} x1={x + 0.4 * xd} y1={y + 0.4 * yd} color="currentColor" />
            <circle cx={s.x(x)} cy={s.y(y)} r={5} fill="var(--error)" />
          </>
        )}
      </Plot>
      <Plot xmin={0} xmax={T} ymin={zlo - pad} ymax={zhi + pad} width={360} height={200} label="z as a function of t along the path, with its tangent line at the current t.">
        {(s) => (
          <>
            <path d={curve(z, 0, T, s, 300)} stroke="var(--error)" strokeWidth={2} fill="none" />
            <path d={`M${s.x(t - 0.6)},${s.y(z(t) - 0.6 * dzdt)}L${s.x(t + 0.6)},${s.y(z(t) + 0.6 * dzdt)}`} stroke="currentColor" strokeWidth={1.8} />
            <circle cx={s.x(t)} cy={s.y(z(t))} r={4.5} fill="var(--error)" />
          </>
        )}
      </Plot>
      <Readout>{`Top: a point moves along the red path through the contour map of f; the black arrow is its velocity (x′, y′). Bottom: the height z = f(x(t), y(t)) felt by the moving point, with the tangent line of slope dz/dt. The chain rule splits that rate into two parts: what the x-motion contributes, f_x x′, and what the y-motion contributes, f_y y′. Where the velocity runs along a contour, the two parts cancel and dz/dt = 0; that is a maximum or minimum of z along the path.`}</Readout>
    </Viz>
  );
}
