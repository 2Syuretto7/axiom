"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { levelSegments, segPath } from "./surface";

type Key = "quartic" | "cusp";
const FAMILIES: Record<Key, { name: string; f: (x: number, y: number) => number; crit: [number, number][]; box: number; min: number; max: number }> = {
  quartic: { name: "x⁴ + y⁴ + x² − y² = c", f: (x, y) => x ** 4 + y ** 4 + x * x - y * y, crit: [[0, 0], [0, Math.SQRT1_2], [0, -Math.SQRT1_2]], box: 1.6, min: -30, max: 100 },
  cusp: { name: "x² + y³ = c", f: (x, y) => x * x + y ** 3, crit: [[0, 0]], box: 2, min: -100, max: 100 },
};

/** Hubbard section 3.1 (Example 3.1.11 and exercise 3.1.2): the level set F = c is a smooth curve whenever no critical point of F lies on it. The plot draws the level set for the chosen c and marks the critical points of F, red when they lie on it. */
export function LevelFamily() {
  const [key, setKey] = useState<Key>("quartic");
  const [c100, setC] = useState(10);
  const F = FAMILIES[key];
  const c = c100 / 100;
  const B = F.box;
  const segs = levelSegments(F.f, -B, B, -B, B, c, 140);
  const onLevel = F.crit.filter(([x, y]) => Math.abs(F.f(x, y) - c) < 1e-9);
  const values = Array.from(new Set(F.crit.map(([x, y]) => fmt(F.f(x, y), 2)))).join(" and ");
  const change = (k: Key) => {
    setKey(k);
    setC((v) => Math.max(FAMILIES[k].min, Math.min(FAMILIES[k].max, v)));
  };
  let text: string;
  if (onLevel.length > 0) {
    text = `At c = ${fmt(c, 2)} the level set passes through a critical point of F, where DF = 0. ${key === "quartic" && Math.abs(c) < 1e-9 ? "Here the curve crosses itself at the origin: no box about 0 contains a graph." : key === "quartic" ? "Here the level set is just the two critical points: not a curve at all." : "Here the curve has a cusp at the origin: y = −|x|^(2/3) is not differentiable at 0."}`;
  } else if (segs.length === 0) {
    text = `At c = ${fmt(c, 2)} the level set is empty, which the theorem allows: there are no points at which to check anything.`;
  } else {
    text = `At c = ${fmt(c, 2)} no critical point lies on the level set, so DF ≠ 0 at every one of its points and, by the implicit function theorem, it is a smooth curve: near each point it is a graph over the x axis or the y axis.`;
  }
  return (
    <Viz label="Which level sets are smooth curves">
      <Controls>
        <Choice<Key> label="Function" value={key} onChange={change} options={(Object.keys(FAMILIES) as Key[]).map((k) => ({ value: k, label: FAMILIES[k].name }))} />
        <Stepper label="c" value={c100} min={F.min} max={F.max} step={5} onChange={setC} format={(v) => fmt(v / 100, 2)} />
      </Controls>
      <Plot xmin={-B} xmax={B} ymin={-B} ymax={B} width={360} height={360} label={`The level set ${F.name} for c = ${fmt(c, 2)}, with the critical points of the function marked.`}>
        {(s) => (
          <>
            <path d={segPath(segs, s)} fill="none" stroke="var(--link)" strokeWidth={2} />
            {F.crit.map(([x, y], i) => {
              const hit = Math.abs(F.f(x, y) - c) < 1e-9;
              return <circle key={i} cx={s.x(x)} cy={s.y(y)} r={hit ? 5 : 3.5} fill={hit ? "var(--error)" : "currentColor"} opacity={hit ? 1 : 0.5} />;
            })}
          </>
        )}
      </Plot>
      <Readout>{`Critical values of F: ${values}. ${text}`}</Readout>
    </Viz>
  );
}
