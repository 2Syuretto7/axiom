"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "lines" | "para" | "trig" | "sideways";
type Ex = {
  name: string;
  f: (x: number) => number;
  g: (x: number) => number;
  a: number;
  b: number;
  win: [number, number, number, number];
  exact: string;
  /** For horizontal slicing: right and left curves as functions of y on [c, d]. */
  y?: { u: (y: number) => number; v: (y: number) => number; c: number; d: number; uName: string; vName: string };
  extra?: (s: { x: (v: number) => number; y: (v: number) => number }) => string;
};
const EX: Record<Key, Ex> = {
  lines: { name: "y = x + 4 and y = 3 − x/2 on [1, 4]", f: (x) => x + 4, g: (x) => 3 - x / 2, a: 1, b: 4, win: [0, 5, 0, 9], exact: "57/4" },
  para: { name: "y = 9 − (x/2)² and y = 6 − x", f: (x) => 9 - (x / 2) ** 2, g: (x) => 6 - x, a: -2, b: 6, win: [-3, 7, -1, 10], exact: "64/3" },
  trig: { name: "y = sin x and y = cos x on [0, π]", f: Math.sin, g: Math.cos, a: 0, b: Math.PI, win: [-0.2, 3.4, -1.2, 1.2], exact: "2√2" },
  sideways: {
    name: "y² = x and x = y + 2",
    f: (x) => Math.sqrt(Math.max(0, x)),
    g: (x) => (x <= 1 ? -Math.sqrt(Math.max(0, x)) : x - 2),
    a: 0,
    b: 4,
    win: [-0.5, 4.5, -1.5, 2.5],
    exact: "9/2",
    y: { u: (y) => y + 2, v: (y) => y * y, c: -1, d: 2, uName: "x = y + 2", vName: "x = y²" },
  },
};
const NS = [4, 8, 16, 32, 64];

/** Area between two curves as a sum of thin strips, vertical (dx) or horizontal (dy). */
export function BetweenCurves() {
  const [key, setKey] = useState<Key>("para");
  const [ni, setNi] = useState(1);
  const [dir, setDir] = useState<"x" | "y">("x");
  const E = EX[key];
  const n = NS[ni];
  const useY = dir === "y" && E.y !== undefined;
  let sum = 0;
  const strips: { x0: number; x1: number; y0: number; y1: number }[] = [];
  if (useY && E.y) {
    const dy = (E.y.d - E.y.c) / n;
    for (let i = 0; i < n; i++) {
      const ym = E.y.c + (i + 0.5) * dy;
      const r = E.y.u(ym);
      const l = E.y.v(ym);
      sum += Math.abs(r - l) * dy;
      strips.push({ x0: Math.min(l, r), x1: Math.max(l, r), y0: E.y.c + i * dy, y1: E.y.c + (i + 1) * dy });
    }
  } else {
    const dx = (E.b - E.a) / n;
    for (let i = 0; i < n; i++) {
      const xm = E.a + (i + 0.5) * dx;
      const t = E.f(xm);
      const b = E.g(xm);
      sum += Math.abs(t - b) * dx;
      strips.push({ x0: E.a + i * dx, x1: E.a + (i + 1) * dx, y0: Math.min(t, b), y1: Math.max(t, b) });
    }
  }
  const [x0, x1, y0, y1] = E.win;
  return (
    <Viz label="area between two curves">
      <Controls>
        <Choice label="Region" value={key} onChange={(k) => { setKey(k); if (!EX[k].y) setDir("x"); }} options={(Object.keys(EX) as Key[]).map((k) => ({ value: k, label: EX[k].name }))} />
      </Controls>
      <Controls>
        <Choice
          label="Strips"
          value={dir}
          onChange={setDir}
          options={E.y ? [{ value: "x", label: "vertical, width dx" }, { value: "y", label: "horizontal, height dy" }] : [{ value: "x", label: "vertical, width dx" }]}
        />
        <Stepper label="number" value={ni} min={0} max={NS.length - 1} onChange={setNi} format={(i) => String(NS[i])} />
      </Controls>
      <p className="mono-line">
        sum of {n} strips = {fmt(sum, 5)} · <span className="hot">exact area = {E.exact}</span>
      </p>
      <Plot xmin={x0} xmax={x1} ymin={y0} ymax={y1} width={480} height={320} label={`The region between ${E.name}, cut into ${n} ${useY ? "horizontal" : "vertical"} strips with total area ${fmt(sum, 4)}.`}>
        {(s) => (
          <>
            {strips.map((r, i) => (
              <rect key={i} x={s.x(r.x0)} y={s.y(r.y1)} width={Math.max(0.5, s.x(r.x1) - s.x(r.x0))} height={Math.max(0.5, s.y(r.y0) - s.y(r.y1))} fill="var(--link)" opacity={0.3} stroke="var(--link)" strokeWidth={n > 32 ? 0 : 0.8} />
            ))}
            {key === "sideways" ? (
              <>
                <path d={curve((x) => Math.sqrt(x), 0, x1, s, 300)} fill="none" stroke="currentColor" strokeWidth={2.2} />
                <path d={curve((x) => -Math.sqrt(x), 0, x1, s, 300)} fill="none" stroke="currentColor" strokeWidth={2.2} />
                <path d={curve((x) => x - 2, x0, x1, s)} fill="none" stroke="var(--error)" strokeWidth={2.2} />
              </>
            ) : (
              <>
                <path d={curve(E.f, x0, x1, s, 300)} fill="none" stroke="currentColor" strokeWidth={2.2} />
                <path d={curve(E.g, x0, x1, s, 300)} fill="none" stroke="var(--error)" strokeWidth={2.2} />
              </>
            )}
          </>
        )}
      </Plot>
      <Readout>
        {key === "trig"
          ? "The curves cross at π/4, so top and bottom swap there. Each strip has height |f − g|, and the integral splits into two pieces."
          : key === "sideways"
            ? useY
              ? "Sliced horizontally, every strip runs from the parabola x = y² on the left to the line x = y + 2 on the right: one integral, ∫ from −1 to 2 of (y + 2 − y²) dy."
              : "Sliced vertically, the bottom of the strip changes at x = 1 (from the lower half of the parabola to the line), so the integral must be split in two. Try horizontal strips."
            : "Each strip has height (top − bottom) and width dx. As the strips get thinner, their total approaches the integral of the difference."}
      </Readout>
    </Viz>
  );
}
