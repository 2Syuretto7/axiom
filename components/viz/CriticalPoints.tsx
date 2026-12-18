"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { SpaceView, type P3 } from "./space";
import { hessian, levelSegments, niceLevels, segPath, type F2 } from "./surface";

type Key = "bowl" | "cubic" | "quartic" | "bumps" | "egg" | "monkey";

const S2 = Math.SQRT1_2;
const FNS: Record<Key, { name: string; f: F2; c: [number, number]; w: number; pts: [number, number][] }> = {
  bowl: { name: "4x² + 9y² + 8x − 36y + 24", f: (x, y) => 4 * x * x + 9 * y * y + 8 * x - 36 * y + 24, c: [-1, 2], w: 2, pts: [[-1, 2]] },
  cubic: { name: "x³/3 + y² + 2xy − 6x − 3y + 4", f: (x, y) => x ** 3 / 3 + y * y + 2 * x * y - 6 * x - 3 * y + 4, c: [1, 0.5], w: 3.5, pts: [[-1, 2.5], [3, -1.5]] },
  quartic: { name: "x⁴ + y⁴ − 16xy", f: (x, y) => x ** 4 + y ** 4 - 16 * x * y, c: [0, 0], w: 3, pts: [[0, 0], [2, 2], [-2, -2]] },
  bumps: { name: "2xy e^(−x² − y²)", f: (x, y) => 2 * x * y * Math.exp(-x * x - y * y), c: [0, 0], w: 2, pts: [[0, 0], [S2, S2], [-S2, -S2], [S2, -S2], [-S2, S2]] },
  egg: { name: "sin x sin y on (0, 2π)²", f: (x, y) => Math.sin(x) * Math.sin(y), c: [Math.PI, Math.PI], w: Math.PI, pts: [[Math.PI / 2, Math.PI / 2], [1.5 * Math.PI, 1.5 * Math.PI], [Math.PI / 2, 1.5 * Math.PI], [1.5 * Math.PI, Math.PI / 2], [Math.PI, Math.PI]] },
  monkey: { name: "x³ − 3xy² (monkey saddle)", f: (x, y) => x ** 3 - 3 * x * y * y, c: [0, 0], w: 1.5, pts: [[0, 0]] },
};

function classify(D: number, fxx: number): { kind: string; color: string } {
  if (Math.abs(D) < 1e-3) return { kind: "test inconclusive (D = 0)", color: "var(--warning, orange)" };
  if (D < 0) return { kind: "saddle point", color: "currentColor" };
  return fxx > 0 ? { kind: "local minimum", color: "var(--link)" } : { kind: "local maximum", color: "var(--error)" };
}

/** Critical points and the second derivative test, D = f_xx f_yy − f_xy². */
export function CriticalPoints() {
  const [key, setKey] = useState<Key>("cubic");
  const [i, setI] = useState(0);
  const { f, name, c, w, pts } = FNS[key];
  const k = Math.min(i, pts.length - 1);
  const x0 = c[0] - w;
  const x1 = c[0] + w;
  const y0 = c[1] - w;
  const y1 = c[1] + w;
  const levels = niceLevels(f, x0, x1, y0, y1, 12);
  const info = pts.map(([x, y]) => {
    const [fxx, fxy, fyy] = hessian(f, x, y);
    const D = fxx * fyy - fxy * fxy;
    return { x, y, fxx, fxy, fyy, D, ...classify(D, fxx) };
  });
  const sel = info[k];
  let zlo = Infinity;
  let zhi = -Infinity;
  for (let a = 0; a <= 30; a++)
    for (let b = 0; b <= 30; b++) {
      const z = f(x0 + (2 * w * a) / 30, y0 + (2 * w * b) / 30);
      zlo = Math.min(zlo, z);
      zhi = Math.max(zhi, z);
    }
  const mid = (zlo + zhi) / 2;
  const half = (zhi - zlo) / 2 || 1;
  const to3 = (x: number, y: number): P3 => [(x - c[0]) / w, (y - c[1]) / w, (0.8 * (f(x, y) - mid)) / half];
  const mesh: P3[][] = [];
  for (let a = 0; a <= 14; a++) {
    const u: P3[] = [];
    const v: P3[] = [];
    for (let b = 0; b <= 40; b++) {
      u.push(to3(x0 + (2 * w * a) / 14, y0 + (2 * w * b) / 40));
      v.push(to3(x0 + (2 * w * b) / 40, y0 + (2 * w * a) / 14));
    }
    mesh.push(u, v);
  }
  return (
    <Viz label="Critical points and the second derivative test">
      <Controls>
        <Choice label="f(x, y)" value={key} onChange={(v) => { setKey(v as Key); setI(0); }} options={(Object.keys(FNS) as Key[]).map((q) => ({ value: q, label: FNS[q].name }))} />
        <Stepper label="critical point" value={k + 1} min={1} max={pts.length} onChange={(n) => setI(n - 1)} />
      </Controls>
      <p className="mono-line">
        ({fmt(sel.x)}, {fmt(sel.y)}): f<sub>xx</sub> = {fmt(sel.fxx, 2)}, f<sub>yy</sub> = {fmt(sel.fyy, 2)}, f<sub>xy</sub> = {fmt(sel.fxy, 2)}, D = {fmt(sel.D, 2)} → <span className="hot">{sel.kind}</span>
      </p>
      <Plot xmin={x0} xmax={x1} ymin={y0} ymax={y1} width={360} height={360} label={`Contour map of ${name} with its critical points.`}>
        {(s) => (
          <>
            {levels.map((L) => (
              <path key={L} d={segPath(levelSegments(f, x0, x1, y0, y1, L, 100), s)} stroke="var(--link)" strokeWidth={1} opacity={0.45} fill="none" />
            ))}
            {info.map((p, j) => (
              <circle key={j} cx={s.x(p.x)} cy={s.y(p.y)} r={j === k ? 7 : 5} fill={p.color} stroke={j === k ? "var(--success)" : "none"} strokeWidth={3} />
            ))}
          </>
        )}
      </Plot>
      <SpaceView R={1} size={360} label={`The graph of ${name}, rescaled to fit, with its critical points.`} initialTilt={28}>
        {(p) => (
          <>
            {mesh.map((ps, j) => (
              <path key={j} d={p.path(ps)} fill="none" stroke="var(--link)" strokeWidth={1} opacity={0.4} />
            ))}
            {info.map((q, j) => {
              const at = p.at(to3(q.x, q.y));
              return <circle key={j} cx={at.x} cy={at.y} r={j === k ? 7 : 5} fill={q.color} stroke={j === k ? "var(--success)" : "none"} strokeWidth={3} />;
            })}
          </>
        )}
      </SpaceView>
      <Readout>{`Every critical point has ∇f = 0, so the tangent plane is horizontal, but the surface can sit on it in three ways. Red: a local maximum (the contours are small closed loops and the surface bends down every way). Blue: a local minimum. Black: a saddle (the contours cross in an X, rising in two opposite directions and falling in the other two). Orange: D = 0, where the test is silent; the monkey saddle has three valleys and three ridges, which no quadratic can show. Step through the points and compare the sign of D with the picture.`}</Readout>
    </Viz>
  );
}
