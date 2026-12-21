"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Stage = "start" | "h" | "g";
type P = [number, number];

/** Munkres section 18 (Theorem 18.3, step 3): g(x, y) = (x + a y², y + a sin x) is the composite k ∘ h of two primitive diffeomorphisms: h(x, y) = (x + a y², y) changes only the first coordinate, and k(u, v) = (u, v + a sin(u − a v²)) changes only the second. The grid is shown at the start, after h, and after k ∘ h = g. */
export function PrimitiveFactor() {
  const [stage, setStage] = useState<Stage>("h");
  const [a10, setA] = useState(4);
  const a = a10 / 10;
  const h = ([x, y]: P): P => [x + a * y * y, y];
  const k = ([u, v]: P): P => [u, v + a * Math.sin(u - a * v * v)];
  const map = (p: P): P => (stage === "start" ? p : stage === "h" ? h(p) : k(h(p)));
  const ticks = Array.from({ length: 9 }, (_, i) => -1 + i * 0.25);
  const lines: P[][] = [
    ...ticks.map((c) => Array.from({ length: 41 }, (_, j) => [c, -1 + j * 0.05] as P)),
    ...ticks.map((c) => Array.from({ length: 41 }, (_, j) => [-1 + j * 0.05, c] as P)),
  ];
  const cell: P[] = [[0.25, 0.25], [0.5, 0.25], [0.5, 0.5], [0.25, 0.5], [0.25, 0.25]];
  const detH = 1;
  const desc =
    stage === "start"
      ? "The square [−1, 1]² with a grid; one cell is shaded."
      : stage === "h"
        ? "After h: each horizontal line y = c slides sideways by a c², so vertical lines bend but horizontal lines stay horizontal. h preserves the second coordinate, and det Dh = 1."
        : "After k: each vertical line u = c is moved up and down along itself. k preserves the first coordinate. The result is g itself.";
  return (
    <Viz label="Factoring a diffeomorphism into primitive ones">
      <Controls>
        <Choice<Stage> label="Stage" value={stage} onChange={setStage} options={[{ value: "start", label: "start" }, { value: "h", label: "after h" }, { value: "g", label: "after k ∘ h = g" }]} />
        <Stepper label="strength a" value={a10} min={0} max={8} onChange={setA} format={(v) => fmt(v / 10, 1)} />
      </Controls>
      <Plot xmin={-1.8} xmax={1.8} ymin={-1.8} ymax={1.8} width={340} height={340} label={`The grid ${stage === "start" ? "before any map" : stage === "h" ? "after the primitive map h" : "after the composite g = k ∘ h"}, with a = ${fmt(a, 1)}.`}>
        {(s) => (
          <>
            {lines.map((l, i) => (
              <polyline key={i} points={l.map(map).map(([x, y]) => `${s.x(x)},${s.y(y)}`).join(" ")} fill="none" stroke="var(--link)" opacity={0.6} />
            ))}
            <polygon points={cell.map(map).map(([x, y]) => `${s.x(x)},${s.y(y)}`).join(" ")} fill="var(--error)" opacity={0.4} />
          </>
        )}
      </Plot>
      <Readout>{`${desc} With a = ${fmt(a, 1)}, det Dh = ${detH} everywhere, and det Dk(u, v) = 1 − 2a² v cos(u − a v²), so det Dg = det Dk(h(x, y)) · det Dh(x, y) = 1 − 2a² y cos x${a10 >= 8 ? "; at this strength it can vanish, and g stops being a diffeomorphism of the whole square" : ""}.`}</Readout>
    </Viz>
  );
}
