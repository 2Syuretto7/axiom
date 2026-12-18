"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "recip" | "hump" | "line" | "between";
type Ex = { name: string; top: (x: number) => number; bottom: (x: number) => number; a: number; b: number; axis: number; exact: number; exactText: string; win: [number, number, number, number] };
const EX: Record<Key, Ex> = {
  recip: { name: "under y = 1/x on [1, 3], about the y-axis", top: (x) => 1 / x, bottom: () => 0, a: 1, b: 3, axis: 0, exact: 4 * Math.PI, exactText: "4π", win: [-3.6, 3.6, -0.3, 1.4] },
  hump: { name: "under y = 2x − x² on [0, 2], about the y-axis", top: (x) => 2 * x - x * x, bottom: () => 0, a: 0, b: 2, axis: 0, exact: (8 * Math.PI) / 3, exactText: "8π/3", win: [-2.6, 2.6, -0.3, 1.4] },
  line: { name: "under y = x on [1, 2], about the line x = −1", top: (x) => x, bottom: () => 0, a: 1, b: 2, axis: -1, exact: (23 * Math.PI) / 3, exactText: "23π/3", win: [-4.6, 2.6, -0.4, 2.4] },
  between: { name: "between y = √x and y = 1/x on [1, 4], about the y-axis", top: Math.sqrt, bottom: (x) => 1 / x, a: 1, b: 4, axis: 0, exact: (94 * Math.PI) / 5, exactText: "94π/5", win: [-4.6, 4.6, -0.3, 2.3] },
};
const NS = [4, 8, 16, 32];

/** A region revolved about a vertical axis, cut into nested shells: volume ≈ Σ 2π(radius)(height)Δx. */
export function CylindricalShells() {
  const [key, setKey] = useState<Key>("recip");
  const [ni, setNi] = useState(1);
  const [pick, setPick] = useState(2);
  const E = EX[key];
  const n = NS[ni];
  const dx = (E.b - E.a) / n;
  const mids = Array.from({ length: n }, (_, i) => E.a + (i + 0.5) * dx);
  const h = (x: number) => E.top(x) - E.bottom(x);
  const shell = (x: number) => 2 * Math.PI * Math.abs(x - E.axis) * h(x) * dx;
  const sum = mids.reduce((t, x) => t + shell(x), 0);
  const k = Math.min(pick, n - 1);
  const xk = mids[k];
  const mirror = (x: number) => 2 * E.axis - x;
  const [x0, x1, y0, y1] = E.win;
  return (
    <Viz label="volumes by cylindrical shells">
      <Controls>
        <Choice label="Solid" value={key} onChange={(v) => { setKey(v); setPick(2); }} options={(Object.keys(EX) as Key[]).map((v) => ({ value: v, label: EX[v].name }))} />
      </Controls>
      <Controls>
        <Stepper label="shells" value={ni} min={0} max={NS.length - 1} onChange={setNi} format={(i) => String(NS[i])} />
        <Stepper label="highlight shell" value={k} min={0} max={n - 1} onChange={setPick} format={(i) => String(i + 1)} />
      </Controls>
      <p className="mono-line">
        shell {k + 1}: radius = {fmt(Math.abs(xk - E.axis), 3)}, height = {fmt(h(xk), 3)}, volume 2π·r·h·Δx = {fmt(shell(xk), 4)} · <span className="hot">sum = {fmt(sum, 5)}, exact {E.exactText} ≈ {fmt(E.exact, 5)}</span>
      </p>
      <Plot xmin={x0} xmax={x1} ymin={y0} ymax={y1} width={480} height={300} label={`The solid formed by revolving the region ${E.name}, cut into ${n} cylindrical shells.`}>
        {(s) => {
          const ax = s.x(E.axis);
          return (
            <>
              <line x1={ax} x2={ax} y1={s.y(y0)} y2={s.y(y1)} stroke="var(--success)" strokeDasharray="6 4" />
              {mids.map((x, i) => {
                const hot = i === k;
                const col = hot ? "var(--error)" : "var(--link)";
                const left = s.x(x - dx / 2);
                const w = Math.max(1, s.x(x + dx / 2) - left);
                const mleft = s.x(mirror(x + dx / 2));
                const top = s.y(E.top(x));
                const bot = s.y(E.bottom(x));
                return (
                  <g key={i} opacity={hot ? 1 : 0.5}>
                    <rect x={left} y={top} width={w} height={Math.max(0, bot - top)} fill={col} opacity={0.35} />
                    <rect x={mleft} y={top} width={w} height={Math.max(0, bot - top)} fill={col} opacity={0.2} />
                    {hot ? (
                      <>
                        <ellipse cx={ax} cy={top} rx={Math.abs(s.x(x) - ax)} ry={Math.max(3, Math.abs(s.x(x) - ax) * 0.12)} fill="none" stroke={col} strokeWidth={2} />
                        <ellipse cx={ax} cy={bot} rx={Math.abs(s.x(x) - ax)} ry={Math.max(3, Math.abs(s.x(x) - ax) * 0.12)} fill="none" stroke={col} strokeWidth={2} strokeDasharray="4 3" />
                      </>
                    ) : null}
                  </g>
                );
              })}
              <path d={curve(E.top, E.a, E.b, s, 300)} fill="none" stroke="currentColor" strokeWidth={2.2} />
              <path d={curve(E.bottom, E.a, E.b, s, 300)} fill="none" stroke="currentColor" strokeWidth={2.2} />
              <path d={curve((x) => E.top(mirror(x)), mirror(E.b), mirror(E.a), s, 300)} fill="none" stroke="currentColor" strokeWidth={1} strokeDasharray="4 3" />
              <path d={curve((x) => E.bottom(mirror(x)), mirror(E.b), mirror(E.a), s, 300)} fill="none" stroke="currentColor" strokeWidth={1} strokeDasharray="4 3" />
            </>
          );
        }}
      </Plot>
      <Readout>
        {`Each vertical strip of width Δx = ${fmt(dx, 3)}, spun about the green axis, sweeps out a thin cylindrical shell. Cut the highlighted shell down one side and unroll it: it is nearly a flat slab of length 2π·${fmt(Math.abs(xk - E.axis), 3)}, height ${fmt(h(xk), 3)} and thickness Δx. The dashed curves are the mirror image of the region.`}
      </Readout>
    </Viz>
  );
}
