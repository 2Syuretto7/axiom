"use client";

import { useRef, useState, type PointerEvent } from "react";
import { Chart } from "./Chart";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { curve } from "./plot";
import { poissonDraw, rng } from "./prob";

const A = 10;

/** Blitzstein and Hwang, section 13.3: points scattered evenly in the plane, and the distance to the nearest one. */
export function PoissonPlane() {
  const [l, setL] = useState(5);
  const [seed, setSeed] = useState(1);
  const [at, setAt] = useState<[number, number]>([5, 5]);
  const ref = useRef<SVGSVGElement>(null);
  const lam = l / 10;
  const u = rng(200 + seed);
  const n = poissonDraw(u, lam * A * A);
  const pts = Array.from({ length: n }, () => [u() * A, u() * A]);
  const dist = pts.map(([x, y]) => Math.hypot(x - at[0], y - at[1]));
  const r = Math.min(...dist);
  const near = dist.indexOf(r);
  const v = rng(3);
  const R = 2000;
  const top = 3 / Math.sqrt(lam * Math.PI);
  const cells = 24;
  const hist = new Array<number>(cells).fill(0);
  for (let i = 0; i < R; i++) {
    // number of points in a big square around the origin, and the nearest of them
    const half = 1.4 * top;
    const m = poissonDraw(v, lam * 4 * half * half);
    let best = Infinity;
    for (let j = 0; j < m; j++) best = Math.min(best, Math.hypot((2 * v() - 1) * half, (2 * v() - 1) * half));
    const c = Math.floor((best / top) * cells);
    if (c < cells) hist[c] += cells / top / R;
  }
  const f = (x: number) => 2 * Math.PI * lam * x * Math.exp(-lam * Math.PI * x * x);
  const peak = 1.25 * f(1 / Math.sqrt(2 * Math.PI * lam));
  const move = (e: PointerEvent) => {
    const b = ref.current?.getBoundingClientRect();
    if (!b) return;
    const c = (t: number) => Math.min(A, Math.max(0, t * A));
    setAt([c((e.clientX - b.left) / b.width), c((e.clientY - b.top) / b.height)]);
  };
  return (
    <Viz label="flowers in a meadow">
      <Controls>
        <Stepper label="points per unit of area" value={l} min={1} max={15} format={(x) => (x / 10).toFixed(1)} onChange={setL} />
        <button type="button" className="viz-button" onClick={() => setSeed(seed + 1)}>
          new meadow
        </button>
      </Controls>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
        <div style={{ flex: "1 1 240px" }}>
          <svg ref={ref} viewBox="0 0 100 100" role="img" aria-label="Random points in a square, with a circle reaching to the nearest one" onPointerDown={move} onPointerMove={(e) => { if (e.buttons) move(e); }} style={{ width: "100%", maxWidth: 300, display: "block", margin: "0 auto", border: "1px solid currentColor", touchAction: "none", cursor: "crosshair" }}>
            {n > 0 ? <circle cx={at[0] * 10} cy={at[1] * 10} r={r * 10} fill="var(--success)" opacity={0.25} /> : null}
            {pts.map(([x, y], i) => (
              <circle key={i} cx={x * 10} cy={y * 10} r={i === near ? 1.7 : 1.1} fill={i === near ? "var(--error)" : "var(--link)"} />
            ))}
            <path d={`M${at[0] * 10 - 2} ${at[1] * 10}h4M${at[0] * 10} ${at[1] * 10 - 2}v4`} stroke="currentColor" strokeWidth={0.7} />
          </svg>
        </div>
        <div style={{ flex: "1 1 260px" }}>
          <Chart x={[0, top]} y={[0, peak]} width={320} height={210} label="Histogram of the distance to the nearest point, with its density">
            {(s) => (
              <>
                {hist.map((h, i) => (
                  <rect key={i} x={s.x((i * top) / cells)} width={s.x(top / cells) - s.x(0) - 1} y={s.y(Math.min(peak, h))} height={s.y(0) - s.y(Math.min(peak, h))} fill="var(--success)" opacity={0.45} />
                ))}
                <path d={curve(f, 0, top, s, 160, peak)} fill="none" stroke="var(--link)" strokeWidth={2.2} />
              </>
            )}
          </Chart>
        </div>
      </div>
      <Readout>
        Tap or drag in the meadow to move the cross. {n} points here; the mean number is {(lam * A * A).toFixed(0)}. Nearest point at distance {n > 0 ? r.toFixed(2) : "–"}. Right: this distance in {R} other meadows. Its mean is 1/(2√λ) = {(0.5 / Math.sqrt(lam)).toFixed(2)}.
      </Readout>
    </Viz>
  );
}
