"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { type Pt, classify, contour, pts, rk2 } from "./ode";

type Case = { label: string; V: (x: number, y: number) => number; text: string; window: [number, number, number, number]; eq: Pt[] };

const CASES: Record<string, Case> = {
  bowl: { label: "x² + 2y²", V: (x, y) => x * x + 2 * y * y, text: "V = x² + 2y²", window: [-2, 2, -2, 2], eq: [[0, 0]] },
  saddle: { label: "x² − y² − 2x + 4y + 5", V: (x, y) => x * x - y * y - 2 * x + 4 * y + 5, text: "V = x² − y² − 2x + 4y + 5", window: [-1, 3, 0, 4], eq: [[1, 2]] },
  wells: { label: "double well", V: (x, y) => x ** 4 / 4 - x * x / 2 + y * y / 2, text: "V = x⁴/4 − x²/2 + y²/2", window: [-2, 2, -1.5, 1.5], eq: [[-1, 0], [0, 0], [1, 0]] },
  wave: { label: "y sin x", V: (x, y) => y * Math.sin(x), text: "V = y sin x", window: [-4, 4, -3, 3], eq: [[-Math.PI, 0], [0, 0], [Math.PI, 0]] },
};

/** Hirsch, Smale and Devaney section 9.3: gradient systems X′ = −grad V. Solutions run downhill, crossing the level curves of V (grey) at right angles; V decreases along every nonconstant solution, so there are no closed orbits, and the equilibria are the critical points of V. */
export function GradientFlow({ potential = "wells" }: Record<string, string>) {
  const [key, setKey] = useState(CASES[potential] ? potential : "wells");
  const C = CASES[key];
  const [x0, x1, y0, y1] = C.window;
  const e = 1e-5;
  const F = ([x, y]: Pt): Pt => [-(C.V(x + e, y) - C.V(x - e, y)) / (2 * e), -(C.V(x, y + e) - C.V(x, y - e)) / (2 * e)];
  const vals: number[] = [];
  for (let i = 0; i <= 20; i++) for (let j = 0; j <= 20; j++) vals.push(C.V(x0 + ((x1 - x0) * i) / 20, y0 + ((y1 - y0) * j) / 20));
  const lo = Math.min(...vals);
  const hi = Math.max(...vals);
  const segs = Array.from({ length: 14 }, (_, k) => lo + ((hi - lo) * (k + 0.5)) / 14).flatMap((c) => contour(C.V, C.window, c, 80));
  const seeds: Pt[] = [];
  for (let i = 0; i < 6; i++) seeds.push([x0 + ((x1 - x0) * (i + 0.5)) / 6, y1 - 0.01], [x0 + ((x1 - x0) * (i + 0.5)) / 6, y0 + 0.01]);
  for (let j = 1; j < 4; j++) seeds.push([x0 + 0.01, y0 + ((y1 - y0) * j) / 4], [x1 - 0.01, y0 + ((y1 - y0) * j) / 4]);
  const inside = ([x, y]: Pt) => x >= x0 && x <= x1 && y >= y0 && y <= y1;
  const curves = seeds.flatMap((p) => [rk2(F, p, 0.01, 800, 50).filter(inside), rk2(F, p, -0.01, 300, 50).filter(inside)]);
  return (
    <Viz label="Gradient flows run downhill">
      <Controls>
        <Choice label="V" options={Object.entries(CASES).map(([value, v]) => ({ value, label: v.label }))} value={key} onChange={setKey} />
      </Controls>
      <Plot xmin={x0} xmax={x1} ymin={y0} ymax={y1} width={380} height={340} label={`Level curves of ${C.text} and solutions of X′ = −grad V.`}>
        {(s) => (
          <>
            {segs.map(([a, b, c, d], i) => (
              <line key={i} x1={s.x(a)} y1={s.y(b)} x2={s.x(c)} y2={s.y(d)} stroke="currentColor" strokeOpacity={0.35} />
            ))}
            {curves.map((c, i) => (
              <polyline key={`c${i}`} points={pts(c, s)} fill="none" stroke="var(--link)" strokeWidth={1.5} />
            ))}
            {C.eq.map((p, i) => (
              <circle key={`e${i}`} cx={s.x(p[0])} cy={s.y(p[1])} r={4.5} fill={classify(F, p).includes("sink") ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.5} />
            ))}
          </>
        )}
      </Plot>
      <Readout>
        X′ = −grad V for {C.text}. Critical points of V: {C.eq.map((p) => `(${fmt(p[0], 3)}, ${fmt(p[1], 3)}) ${classify(F, p)}`).join("; ")}. Minima of V are sinks, maxima are sources and saddle points of V are saddles; the Jacobian there is minus the Hessian of V, which is symmetric, so the eigenvalues are real and no equilibrium is a spiral or a centre.
      </Readout>
    </Viz>
  );
}
