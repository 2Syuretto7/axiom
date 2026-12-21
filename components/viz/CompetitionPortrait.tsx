"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { type Pt, classify, jacobian, pts, rk2 } from "./ode";

type Model = { label: string; F: (p: Pt) => Pt; text: string; eq: Pt[] };

const MODELS: Record<string, Model> = {
  sheep: {
    label: "rabbits versus sheep",
    F: ([x, y]) => [x * (3 - x - 2 * y), y * (2 - x - y)],
    text: "x′ = x(3 − x − 2y), y′ = y(2 − x − y)",
    eq: [[0, 0], [3, 0], [0, 2], [1, 1]],
  },
  coexist: {
    label: "weak competition",
    F: ([x, y]) => [x * (3 - 2 * x - y), y * (2 - x - y)],
    text: "x′ = x(3 − 2x − y), y′ = y(2 − x − y)",
    eq: [[0, 0], [1.5, 0], [0, 2], [1, 1]],
  },
};

/** Strogatz section 6.4: two species competing for the same grass. Each dot in the background is coloured by where its solution ends up; in the rabbits-versus-sheep model the stable manifold of the saddle (1, 1) is the boundary between the two basins, and one species always dies out. With weaker competition both survive. */
export function CompetitionPortrait({ model = "sheep" }: Record<string, string>) {
  const [key, setKey] = useState(MODELS[model] ? model : "sheep");
  const M = MODELS[key];
  const [sx, setSx] = useState(5);
  const [sy, setSy] = useState(12);
  const W = 3.5;
  const sinks = M.eq.filter((p) => classify(M.F, p).includes("sink"));
  const fate = (p: Pt) => {
    const tr = rk2(M.F, p, 0.05, 500, 50);
    const end = tr[tr.length - 1];
    let best = -1;
    let dist = 0.3;
    sinks.forEach((q, i) => {
      const dd = Math.hypot(end[0] - q[0], end[1] - q[1]);
      if (dd < dist) {
        dist = dd;
        best = i;
      }
    });
    return best;
  };
  const colours = ["var(--success)", "var(--error)", "var(--link)"];
  const grid: { p: Pt; c: number }[] = [];
  for (let i = 0; i < 18; i++)
    for (let j = 0; j < 18; j++) {
      const p: Pt = [(W * (i + 0.5)) / 18, (W * (j + 0.5)) / 18];
      grid.push({ p, c: fate(p) });
    }
  // The stable manifold of a saddle, by integrating backwards from points just off it along the stable eigenvector.
  const manifolds = M.eq
    .filter((p) => classify(M.F, p) === "saddle")
    .flatMap((p) => {
      const [a, b, c, d] = jacobian(M.F, p);
      const tr = a + d;
      const lam = (tr - Math.sqrt(tr * tr - 4 * (a * d - b * c))) / 2;
      const v: Pt = Math.abs(b) > 1e-9 ? [b, lam - a] : [lam - d, c];
      const n = Math.hypot(v[0], v[1]);
      return [1, -1].map((sg) => rk2(M.F, [p[0] + (sg * 1e-3 * v[0]) / n, p[1] + (sg * 1e-3 * v[1]) / n], -0.02, 600, 20).filter(([x, y]) => x >= 0 && y >= 0 && x <= W && y <= W));
    });
  const start: Pt = [(W * sx) / 20, (W * sy) / 20];
  const traj = rk2(M.F, start, 0.02, 1500, 50);
  const end = traj[traj.length - 1];
  return (
    <Viz label="Two species competing for the same food">
      <Controls>
        <Choice label="model" options={Object.entries(MODELS).map(([value, v]) => ({ value, label: v.label }))} value={key} onChange={setKey} />
        <Stepper label="rabbits at start" value={sx} min={1} max={20} onChange={setSx} format={(v) => fmt((W * v) / 20, 3)} />
        <Stepper label="sheep at start" value={sy} min={1} max={20} onChange={setSy} format={(v) => fmt((W * v) / 20, 3)} />
      </Controls>
      <Plot xmin={0} xmax={W} ymin={0} ymax={W} width={380} height={380} label={`Basins of attraction for ${M.text}, with x rabbits and y sheep, and the solution from (${fmt(start[0], 2)}, ${fmt(start[1], 2)}).`}>
        {(s) => (
          <>
            {grid.map((g, i) => (g.c < 0 ? null : <circle key={i} cx={s.x(g.p[0])} cy={s.y(g.p[1])} r={3} fill={colours[g.c]} opacity={0.35} />))}
            {manifolds.map((m, i) => (
              <polyline key={`m${i}`} points={pts(m, s)} fill="none" stroke="currentColor" strokeWidth={2} />
            ))}
            <polyline points={pts(traj, s)} fill="none" stroke="var(--link)" strokeWidth={2} />
            <circle cx={s.x(start[0])} cy={s.y(start[1])} r={4} fill="var(--link)" />
            {M.eq.map((p, i) => (
              <circle key={`e${i}`} cx={s.x(p[0])} cy={s.y(p[1])} r={4} fill={classify(M.F, p).includes("sink") ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.5} />
            ))}
          </>
        )}
      </Plot>
      <Readout>
        {M.text}. Equilibria: {M.eq.map((p) => `(${fmt(p[0], 2)}, ${fmt(p[1], 2)}) ${classify(M.F, p)}`).join("; ")}. The solution from the chosen start ends near ({fmt(end[0], 2)}, {fmt(end[1], 2)}).{" "}
        {key === "sheep"
          ? "The black curve, the stable manifold of the saddle (1, 1), divides the quadrant into the basin where the rabbits win and the basin where the sheep win."
          : "Every solution with both species present tends to (1, 1): each species limits itself more than it limits the other, and they coexist."}
      </Readout>
    </Viz>
  );
}
