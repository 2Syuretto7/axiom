"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type K = "henon" | "koch" | "cantor";

/** Strogatz section 11.4: box dimension. Cover the set by a grid of boxes of side ε = 2^−k and count the boxes N(ε) that contain a point of it; the box dimension is the slope of log N against log(1/ε). The points are 40 000 iterates of the Hénon map (a = 1.4, b = 0.3), the midpoints of the segments of the stage-7 von Koch curve, or the midpoints of the intervals of stage 12 of the Cantor set, with boxes of side 2^−k for the Hénon attractor and 3^−k for the other two; their dimensions are about 1.26, log 4 / log 3 ≈ 1.262 and log 2 / log 3 ≈ 0.631. */
export function BoxCounting({ set = "henon" }: Record<string, string>) {
  const [k, setK] = useState<K>(["henon", "koch", "cantor"].includes(set) ? (set as K) : "henon");
  let pts: [number, number][] = [];
  if (k === "henon") {
    let x = 0;
    let y = 0;
    for (let i = 0; i < 40100; i++) {
      const nx = 1 - 1.4 * x * x + y;
      y = 0.3 * x;
      x = nx;
      if (i >= 100) pts.push([(x + 1.5) / 3, (y + 0.45) / 3]);
    }
  } else if (k === "koch") {
    pts = [
      [0, 0],
      [1, 0],
    ];
    for (let i = 0; i < 7; i++) {
      const next: [number, number][] = [pts[0]];
      for (let j = 0; j < pts.length - 1; j++) {
        const [x1, y1] = pts[j];
        const [x2, y2] = pts[j + 1];
        const dx = (x2 - x1) / 3;
        const dy = (y2 - y1) / 3;
        const a: [number, number] = [x1 + dx, y1 + dy];
        next.push(a, [a[0] + dx / 2 - (Math.sqrt(3) / 2) * dy, a[1] + dy / 2 + (Math.sqrt(3) / 2) * dx], [x1 + 2 * dx, y1 + 2 * dy], [x2, y2]);
      }
      pts = next;
    }
    pts = pts.slice(1).map(([x, y], i) => [(x + pts[i][0]) / 2, (y + pts[i][1]) / 2] as [number, number]);
  } else {
    let a = [0];
    for (let i = 0; i < 12; i++) a = a.flatMap((v) => [v, v + 2 * 3 ** -(i + 1)]);
    pts = a.map((v) => [v + 0.5 * 3 ** -12, 0.5]);
  }
  const data: [number, number][] = [];
  const base = k === "henon" ? 2 : 3;
  const exps = base === 2 ? [2, 3, 4, 5, 6, 7, 8] : [1, 2, 3, 4, 5, 6];
  for (const e of exps) {
    const m = base ** e;
    const seen = new Set<number>();
    for (const [x, y] of pts) seen.add(Math.min(m - 1, Math.floor(x * m * (1 - 1e-12))) * 8192 + Math.min(m - 1, Math.floor(y * m)));
    data.push([e * Math.log(base), Math.log(seen.size)]);
  }
  const fit = data.slice(base === 2 ? 2 : 1);
  const mx = fit.reduce((s, p) => s + p[0], 0) / fit.length;
  const my = fit.reduce((s, p) => s + p[1], 0) / fit.length;
  const slope = fit.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0) / fit.reduce((s, p) => s + (p[0] - mx) ** 2, 0);
  const exact: Record<K, string> = { henon: "about 1.26", koch: `log 4 / log 3 ≈ ${fmt(Math.log(4) / Math.log(3), 3)}`, cantor: `log 2 / log 3 ≈ ${fmt(Math.log(2) / Math.log(3), 3)}` };
  return (
    <Viz label="Counting boxes">
      <Controls>
        <Choice
          label="set"
          options={[
            { value: "henon", label: "Hénon attractor" },
            { value: "koch", label: "von Koch curve" },
            { value: "cantor", label: "Cantor set" },
          ]}
          value={k}
          onChange={setK}
        />
      </Controls>
      <Plot xmin={0} xmax={7} ymin={0} ymax={12} width={460} height={320} label="The logarithm of the number of occupied boxes against the logarithm of one over the box size.">
        {(s) => (
          <>
            <line x1={s.x(data[0][0])} y1={s.y(my + slope * (data[0][0] - mx))} x2={s.x(data[data.length - 1][0])} y2={s.y(my + slope * (data[data.length - 1][0] - mx))} stroke="var(--error)" strokeOpacity={0.7} />
            {data.map(([a, b]) => (
              <circle key={a} cx={s.x(a)} cy={s.y(b)} r={4} fill="var(--link)" />
            ))}
          </>
        )}
      </Plot>
      <Readout>
        Horizontal axis log(1/ε), for boxes of side ε = {base === 2 ? "1/4, 1/8, …, 1/256" : "1/3, 1/9, …, 1/729"} of the frame; vertical axis log N(ε). The counts are {data.map(([, b]) => Math.round(Math.exp(b))).join(", ")}. The slope of the fitted line over the {fit.length} smallest box sizes is {fmt(slope, 3)}, an estimate of the box dimension, compared with {exact[k]}.
      </Readout>
    </Viz>
  );
}
