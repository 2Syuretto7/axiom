"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { Plot } from "./plot";
import { type Pt, classify, contour, pts, rk2 } from "./ode";

type Case = { label: string; F: (p: Pt) => Pt; text: string; window: [number, number, number, number]; eq: Pt[]; seeds: Pt[]; note: string };

const CASES: Record<string, Case> = {
  parabola: {
    label: "x′ = y − x²",
    F: ([x, y]) => [y - x * x, x - 2],
    text: "x′ = y − x², y′ = x − 2",
    window: [-1, 5, -2, 10],
    eq: [[2, 4]],
    seeds: [[0, 1], [1, 6], [3, 2], [4, 9], [0, 8], [3.5, 5], [1, -1], [4.5, 0]],
    note: "The parabola y = x² (where x′ = 0) and the line x = 2 (where y′ = 0) cut the plane into four basic regions. The field points into the region above the parabola and right of the line, so solutions there are trapped and go off to the north-east; similarly for the region opposite. The equilibrium (2, 4) is a saddle, and only its stable curve avoids both fates.",
  },
  heteroclinic: {
    label: "saddle connection",
    F: ([x, y]) => [x * x - 1, -x * y],
    text: "x′ = x² − 1, y′ = −xy",
    window: [-2.5, 2.5, -2, 2],
    eq: [[-1, 0], [1, 0]],
    seeds: [[-0.5, 1], [0.5, -1], [-2, 0.5], [2, -0.5], [0, 1.6], [0, -1.6], [-1.5, 1.5], [1.5, -1.5]],
    note: "The lines x = ±1 (where x′ = 0) are invariant, and so is the x-axis (where y′ = 0). The segment of the axis between the saddles is a single solution running from (1, 0) to (−1, 0): a saddle connection. Solutions never cross the axis.",
  },
  broken: {
    label: "broken connection",
    F: ([x, y]) => [x * x - 1, -x * y + 0.3 * (x * x - 1)],
    text: "x′ = x² − 1, y′ = −xy + 0.3(x² − 1)",
    window: [-2.5, 2.5, -2, 2],
    eq: [[-1, 0], [1, 0]],
    seeds: [[-0.5, 1], [0.5, -1], [-2, 0.5], [2, -0.5], [0, 1.6], [0, -1.6], [-1.5, 1.5], [1.5, -1.5]],
    note: "With a = 0.3 the y-nullcline is the curve y = a(x² − 1)/x, and between the saddles the field points south-west across the x-axis. The saddle connection is broken: solutions can now pass from the upper half-plane to the lower one between the lines x = ±1.",
  },
  competition: {
    label: "competition",
    F: ([x, y]) => [x * (2 - y - 2 * x), y * (3 - 3 * y - x)],
    text: "x′ = x(2 − y − 2x), y′ = y(3 − 3y − x)",
    window: [0, 2, 0, 2],
    eq: [[0, 0], [1, 0], [0, 1], [0.6, 0.8]],
    seeds: [[0.1, 1.9], [1.9, 0.1], [1.9, 1.9], [0.1, 0.1], [0.05, 1], [1, 0.05], [1.5, 1.5], [0.3, 0.2]],
    note: "Besides the axes, the x-nullcline is the line 2x + y = 2 and the y-nullcline is the line x + 3y = 3. They cross at (0.6, 0.8). In the region between the two lines the field points towards the crossing, which is a sink: both species survive.",
  },
};

const ARROWS: Record<string, string> = { "1,1": "north-east", "-1,1": "north-west", "1,-1": "south-east", "-1,-1": "south-west" };

/** Hirsch, Smale and Devaney section 9.1: nullclines. The x-nullcline (where x′ = 0, red) and the y-nullcline (where y′ = 0, green) divide the plane into basic regions in which the field points in one of four compass directions; the grey ticks show the direction class at sample points. */
export function NullclineRegions({ system = "parabola" }: Record<string, string>) {
  const [key, setKey] = useState(CASES[system] ? system : "parabola");
  const C = CASES[key];
  const [x0, x1, y0, y1] = C.window;
  const fx = contour((x, y) => C.F([x, y])[0], C.window, 0, 80);
  const fy = contour((x, y) => C.F([x, y])[1], C.window, 0, 80);
  const dx = (x1 - x0) / 14;
  const dy = (y1 - y0) / 12;
  const ticks: { p: Pt; d: Pt }[] = [];
  for (let i = 0; i < 14; i++)
    for (let j = 0; j < 12; j++) {
      const p: Pt = [x0 + dx * (i + 0.5), y0 + dy * (j + 0.5)];
      const v = C.F(p);
      ticks.push({ p, d: [Math.sign(v[0]), Math.sign(v[1])] });
    }
  const inside = ([x, y]: Pt) => x >= x0 && x <= x1 && y >= y0 && y <= y1;
  const h = (x1 - x0) / 400;
  const curves = C.seeds.flatMap((p) => [rk2(C.F, p, h, 800, 1e3).filter(inside), rk2(C.F, p, -h, 800, 1e3).filter(inside)]);
  const sample = C.F([x0 + 0.3 * (x1 - x0), y0 + 0.8 * (y1 - y0)]);
  return (
    <Viz label="Nullclines and basic regions">
      <Controls>
        <Choice label="system" options={Object.entries(CASES).map(([value, v]) => ({ value, label: v.label }))} value={key} onChange={setKey} />
      </Controls>
      <Plot xmin={x0} xmax={x1} ymin={y0} ymax={y1} width={400} height={340} label={`Nullclines, direction classes and solutions of ${C.text}.`}>
        {(s) => {
          const ax = (dx * 0.3 * (s.x(x1) - s.x(x0))) / (x1 - x0);
          return (
            <>
              {ticks.map((t, i) => (
                <line key={i} x1={s.x(t.p[0])} y1={s.y(t.p[1])} x2={s.x(t.p[0]) + t.d[0] * ax} y2={s.y(t.p[1]) - t.d[1] * ax} stroke="currentColor" strokeOpacity={0.35} />
              ))}
              {curves.map((c, i) => (
                <polyline key={`c${i}`} points={pts(c, s)} fill="none" stroke="var(--link)" strokeOpacity={0.85} />
              ))}
              {fx.map(([a, b, c, d], i) => (
                <line key={`x${i}`} x1={s.x(a)} y1={s.y(b)} x2={s.x(c)} y2={s.y(d)} stroke="var(--error)" strokeWidth={2.2} />
              ))}
              {fy.map(([a, b, c, d], i) => (
                <line key={`y${i}`} x1={s.x(a)} y1={s.y(b)} x2={s.x(c)} y2={s.y(d)} stroke="var(--success)" strokeWidth={2.2} />
              ))}
              {C.eq.map((p, i) => (
                <circle key={`e${i}`} cx={s.x(p[0])} cy={s.y(p[1])} r={4.5} fill={classify(C.F, p).includes("sink") ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.5} />
              ))}
            </>
          );
        }}
      </Plot>
      <Readout>
        {C.text}. Equilibria where the nullclines meet: {C.eq.map((p) => `(${p[0]}, ${p[1]}) ${classify(C.F, p)}`).join("; ")}. Near the top left the field points {ARROWS[`${Math.sign(sample[0])},${Math.sign(sample[1])}`] ?? "along a nullcline"}. {C.note}
      </Readout>
    </Viz>
  );
}
