"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { SpaceView, type P3 } from "./space";
import { graphMesh, levelSegments, segPath, type F2 } from "./surface";

type Key = "bowl" | "dome" | "saddle" | "waves" | "cone" | "bump";

const FNS: Record<Key, { name: string; f: F2; level: (c: number) => string }> = {
  bowl: { name: "z = (x² + y²)/3", f: (x, y) => (x * x + y * y) / 3, level: (c) => (c > 0 ? `x² + y² = ${fmt(3 * c)}: a circle of radius ${fmt(Math.sqrt(3 * c))}` : c === 0 ? "the single point (0, 0)" : "empty: the surface never goes this low") },
  dome: { name: "z = √(9 − x² − y²)", f: (x, y) => Math.sqrt(9 - x * x - y * y), level: (c) => (c >= 0 && c < 3 ? `x² + y² = ${fmt(9 - c * c)}: a circle of radius ${fmt(Math.sqrt(9 - c * c))}` : c === 3 ? "the single point (0, 0)" : "empty: c is outside the range [0, 3]") },
  saddle: { name: "z = (y² − x²)/3", f: (x, y) => (y * y - x * x) / 3, level: (c) => (c === 0 ? "y = ±x: two crossing lines" : `y² − x² = ${fmt(3 * c)}: a hyperbola opening ${c > 0 ? "up and down" : "left and right"}`) },
  waves: { name: "z = 2 sin x cos y", f: (x, y) => 2 * Math.sin(x) * Math.cos(y), level: (c) => (Math.abs(c) <= 2 ? `sin x cos y = ${fmt(c / 2)}: closed loops and curves around the peaks and pits` : "empty: c is outside the range [−2, 2]") },
  cone: { name: "z = 3 − √(x² + y²)", f: (x, y) => 3 - Math.sqrt(x * x + y * y), level: (c) => (c < 3 ? `x² + y² = ${fmt((3 - c) ** 2)}: a circle of radius ${fmt(3 - c)}` : c === 3 ? "the single point (0, 0)" : "empty: the cone never goes this high") },
  bump: { name: "z = 3e^(−(x² + y²)/3)", f: (x, y) => 3 * Math.exp(-(x * x + y * y) / 3), level: (c) => (c > 0 && c < 3 ? `x² + y² = ${fmt(-3 * Math.log(c / 3))}: a circle of radius ${fmt(Math.sqrt(-3 * Math.log(c / 3)))}` : c === 3 ? "the single point (0, 0)" : "empty: c is outside the range (0, 3]") },
};

const LEVELS = [-2.5, -2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2, 2.5];

/** The graph of z = f(x, y) and its contour map: slice the surface at height c and drop the slice onto the floor. */
export function SurfaceContour() {
  const [key, setKey] = useState<Key>("bowl");
  const [c, setC] = useState(1);
  const R = 3;
  const { f, name, level } = FNS[key];
  const mesh = graphMesh(f, -R, R, -R, R, 3.2, 12, 48);
  const segs = levelSegments(f, -R, R, -R, R, c, 90);
  const lifted: [P3, P3][] = segs.map(([a, b, d, e]) => [[a, b, c], [d, e, c]]);
  const floor: [P3, P3][] = segs.map(([a, b, d, e]) => [[a, b, -R], [d, e, -R]]);
  const sq = (z: number): P3[] => [[-R, -R, z], [R, -R, z], [R, R, z], [-R, R, z]];
  return (
    <Viz label="Graphs, level curves and contour maps">
      <Controls>
        <Choice label="function" value={key} onChange={(v) => setKey(v as Key)} options={(Object.keys(FNS) as Key[]).map((k) => ({ value: k, label: FNS[k].name }))} />
        <Stepper label="c" value={c} min={-3} max={3} step={0.25} onChange={setC} />
      </Controls>
      <p className="mono-line">
        {name}, level c = {fmt(c)}: <span className="hot">{level(c)}</span>
      </p>
      <SpaceView R={R} label={`The graph of ${name} cut by the plane z = ${fmt(c)}.`} initialTilt={25}>
        {(p) => (
          <>
            <path d={p.path(sq(-R), true)} fill="currentColor" fillOpacity={0.04} stroke="currentColor" strokeOpacity={0.2} />
            <path d={p.path(sq(c), true)} fill="var(--success)" fillOpacity={0.08} stroke="var(--success)" strokeOpacity={0.4} />
            {mesh.map((ps, i) => (
              <path key={i} d={p.path(ps)} fill="none" stroke="var(--link)" strokeWidth={1} opacity={0.45} />
            ))}
            {lifted.map(([u, v], i) => (
              <path key={`l${i}`} d={p.path([u, v])} stroke="var(--error)" strokeWidth={2.6} strokeLinecap="round" />
            ))}
            {floor.map(([u, v], i) => (
              <path key={`f${i}`} d={p.path([u, v])} stroke="var(--error)" strokeWidth={1.4} opacity={0.6} />
            ))}
          </>
        )}
      </SpaceView>
      <Plot xmin={-R} xmax={R} ymin={-R} ymax={R} width={360} height={360} label={`Contour map of ${name} with the level c = ${fmt(c)} highlighted.`}>
        {(s) => (
          <>
            {LEVELS.map((L) => (
              <path key={L} d={segPath(levelSegments(f, -R, R, -R, R, L, 70), s)} stroke="var(--link)" strokeWidth={1} opacity={0.5} fill="none" />
            ))}
            <path d={segPath(segs, s)} stroke="var(--error)" strokeWidth={2.6} strokeLinecap="round" fill="none" />
          </>
        )}
      </Plot>
      <Readout>{`Top: the surface as a blue mesh, the plane z = c in green, and where they meet, the level curve, in red, with its shadow on the floor. Bottom: the contour map, the floor seen from above, with levels every 0.5 in blue and the level c in red. Where the contours crowd together the surface is steep; where they spread apart it is nearly flat. Drag c past the top or bottom of the range and the level curve disappears.`}</Readout>
    </Viz>
  );
}
