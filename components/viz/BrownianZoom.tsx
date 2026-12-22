"use client";

import { useMemo, useState } from "react";
import { Chart } from "./Chart";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { normalDraw, rng } from "./prob";

const N = 256;
const ZOOMS = 6;

/** Splits every piece of a Brownian path of duration dt into two, moving each midpoint by the right normal amount. */
function refine(path: number[], dt: number, u: () => number) {
  const out = [path[0]];
  for (let i = 1; i < path.length; i++) {
    out.push((path[i - 1] + path[i]) / 2 + (Math.sqrt(dt) / 2) * normalDraw(u), path[i]);
  }
  return out;
}

/** The beginning of one Brownian path at successive magnifications: view z shows the times 0 to 4^(-z). */
function views(seed: number) {
  const u = rng(seed);
  let path = [0];
  for (let i = 0; i < N; i++) path.push(path[i] + normalDraw(u) / Math.sqrt(N));
  const all = [path];
  for (let z = 1; z <= ZOOMS; z++) {
    const dt = 4 ** (1 - z) / N;
    path = refine(refine(path.slice(0, N / 4 + 1), dt, u), dt / 2, u);
    all.push(path);
  }
  return all;
}

/** Ross and Peköz, remark 7.3: four times the magnification in time and twice in height, and nothing seems to change. */
export function BrownianZoom() {
  const [kind, setKind] = useState("brown");
  const [z, setZ] = useState(0);
  const [seed, setSeed] = useState(3);
  const all = useMemo(() => views(seed), [seed]);
  const end = 4 ** -z;
  const high = 2.5 * 2 ** -z;
  const smooth = (t: number) => Math.sin(5 * t);
  const values = kind === "brown" ? all[z] : Array.from({ length: N + 1 }, (_, i) => smooth((i / N) * end));
  return (
    <Viz label="magnifying a path">
      <Choice
        label="path"
        options={[
          { value: "brown", label: "Brownian path" },
          { value: "smooth", label: "smooth curve sin 5t" },
        ]}
        value={kind}
        onChange={setKind}
      />
      <Controls>
        <Stepper label="magnification of time" value={z} min={0} max={ZOOMS} onChange={setZ} format={(v) => `× ${4 ** v}`} />
        <button type="button" className="viz-button" onClick={() => setSeed(seed + 1)}>
          new path
        </button>
      </Controls>
      <Chart x={[0, 1]} y={[-1, 1]} width={560} height={260} label="The path near time zero, magnified">
        {(s) => (
          <>
            <polyline points={values.map((v, i) => `${s.x(i / N)},${s.y(Math.max(-1, Math.min(1, v / high)))}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={1.4} />
            {z < ZOOMS && (
              <rect x={s.x(0)} width={s.x(0.25) - s.x(0)} y={s.y(0.5)} height={s.y(-0.5) - s.y(0.5)} fill="none" stroke="var(--error)" strokeDasharray="5 4" />
            )}
          </>
        )}
      </Chart>
      <Readout>
        The axes are in units of the window: it shows the times 0 to {z === 0 ? "1" : `1/${4 ** z}`} and the heights −{high.toPrecision(3)} to {high.toPrecision(3)}. The dashed box is the next window.{" "}
        {kind === "brown" ? "Four times in time, twice in height: the picture is a different one, but of the same kind." : "Under this magnification the smooth curve becomes a flat line."}
      </Readout>
    </Viz>
  );
}
