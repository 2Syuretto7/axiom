"use client";

import { useState } from "react";
import { Chart } from "./Chart";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { curve } from "./plot";
import { normalDraw, rng } from "./prob";

type Kind = "stick" | "normal" | "square" | "disc";
const Z = normalDraw;
const K: Record<Kind, { x: [number, number]; y: [number, number]; draw: (u: () => number) => [number, number]; g: (x: number) => number }> = {
  stick: { x: [0, 1], y: [0, 1], draw: (u) => { const x = u(); return [x, x * u()]; }, g: (x) => x / 2 },
  normal: { x: [-3, 3], y: [-3, 3], draw: (u) => { const x = Z(u); return [x, 0.7 * x + Math.sqrt(0.51) * Z(u)]; }, g: (x) => 0.7 * x },
  square: { x: [-1, 1], y: [-1, 2], draw: (u) => { const x = 2 * u() - 1; return [x, x * x + 0.3 * Z(u)]; }, g: (x) => x * x },
  disc: { x: [-1, 1], y: [-1, 1], draw: (u) => { const r = Math.sqrt(u()); const t = 2 * Math.PI * u(); return [r * Math.cos(t), r * Math.sin(t)]; }, g: () => 0 },
};

/** Blitzstein and Hwang, section 9.2: cut the cloud into strips, average each strip, and E(Y | X) appears. */
export function ConditionalMean() {
  const [kind, setKind] = useState<Kind>("stick");
  const [strips, setStrips] = useState(6);
  const [at, setAt] = useState(2);
  const [show, setShow] = useState(false);
  const k = K[kind];
  const u = rng(9);
  const pts = Array.from({ length: 1500 }, () => k.draw(u)).filter((p) => p[0] > k.x[0] && p[0] < k.x[1]);
  const i = Math.min(at, strips - 1);
  const w = (k.x[1] - k.x[0]) / strips;
  const cells = Array.from({ length: strips }, (_, j) => {
    const a = k.x[0] + j * w;
    const ys = pts.filter((p) => p[0] >= a && p[0] < a + w).map((p) => p[1]);
    return { a, n: ys.length, m: ys.reduce((s, y) => s + y, 0) / Math.max(1, ys.length) };
  });
  const c = cells[i];
  return (
    <Viz label="averaging strip by strip">
      <Controls>
        <Choice
          label="pair"
          value={kind}
          onChange={setKind}
          options={[
            { value: "stick", label: "stick broken twice" },
            { value: "normal", label: "bivariate normal" },
            { value: "square", label: "Y near X²" },
            { value: "disc", label: "point in a disc" },
          ]}
        />
      </Controls>
      <Controls>
        <Stepper label="number of strips" value={strips} min={1} max={30} onChange={setStrips} />
        <Stepper label="strip" value={i} min={0} max={strips - 1} onChange={setAt} format={(v) => String(v + 1)} />
        <button type="button" className="viz-button" onClick={() => setShow(!show)}>
          {show ? "hide" : "show"} E(Y | X = x)
        </button>
      </Controls>
      <Chart x={k.x} y={k.y} label="Sampled points, with the mean of each strip" height={290}>
        {(s) => (
          <>
            <rect x={s.x(c.a)} width={s.x(c.a + w) - s.x(c.a)} y={s.y(k.y[1])} height={s.y(k.y[0]) - s.y(k.y[1])} fill="var(--error)" opacity={0.1} />
            {pts.map((p, j) => (
              <circle key={j} cx={s.x(p[0])} cy={s.y(p[1])} r={1.6} fill="var(--link)" opacity={p[1] < k.y[0] || p[1] > k.y[1] ? 0 : 0.35} />
            ))}
            {cells.map((d) => (
              <line key={d.a} x1={s.x(d.a)} x2={s.x(d.a + w)} y1={s.y(d.m)} y2={s.y(d.m)} stroke="var(--error)" strokeWidth={3} />
            ))}
            {show ? <path d={curve(k.g, k.x[0], k.x[1], s)} fill="none" stroke="var(--success)" strokeWidth={2.2} /> : null}
          </>
        )}
      </Chart>
      <Readout>
        Strip {i + 1}: X between {c.a.toFixed(2)} and {(c.a + w).toFixed(2)}. It holds {c.n} of the {pts.length} points, and their mean height is {c.m.toFixed(3)}. The mean of all the strip means, each weighted with its number of points, is {(cells.reduce((s, d) => s + d.n * d.m, 0) / pts.length).toFixed(3)}, the mean of Y, however many strips you take.
      </Readout>
    </Viz>
  );
}
