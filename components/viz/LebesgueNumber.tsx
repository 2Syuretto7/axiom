"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type CoverKey = "three" | "tight" | "many";
const COVERS: Record<CoverKey, { name: string; sets: [number, number][] }> = {
  three: { name: "three intervals", sets: [[-0.2, 0.45], [0.3, 0.75], [0.6, 1.2]] },
  tight: { name: "thin overlaps", sets: [[-0.2, 0.52], [0.48, 1.2]] },
  many: { name: "five intervals", sets: [[-0.1, 0.25], [0.2, 0.45], [0.4, 0.62], [0.55, 0.85], [0.8, 1.1]] },
};

/** Pugh section 2.7: for an open cover of a compact set, λ(x) = the largest r such that B(x, r) lies inside one member is a continuous positive function, so its minimum, the Lebesgue number, is positive. */
export function LebesgueNumber() {
  const [ck, setCk] = useState<CoverKey>("three");
  const [x100, setX100] = useState(40);
  const sets = COVERS[ck].sets;
  const lam = (x: number) => Math.max(...sets.map(([a, b]) => (x > a && x < b ? Math.min(x - a, b - x) : 0)));
  let delta = Infinity;
  let argmin = 0;
  for (let i = 0; i <= 1000; i++) {
    const t = i / 1000;
    const v = lam(t);
    if (v < delta) {
      delta = v;
      argmin = t;
    }
  }
  const x = x100 / 100;
  const owner = sets.findIndex(([a, b]) => x - delta > a - 1e-9 && x + delta < b + 1e-9);
  return (
    <Viz label="the Lebesgue number of a cover of [0, 1]">
      <Controls>
        <Choice label="Cover" value={ck} onChange={setCk} options={(Object.keys(COVERS) as CoverKey[]).map((k) => ({ value: k, label: COVERS[k].name }))} />
        <Stepper label="x" value={x100} min={0} max={100} onChange={setX100} format={(n) => fmt(n / 100, 2)} />
      </Controls>
      <Plot xmin={-0.25} xmax={1.25} ymin={-0.05 - 0.06 * sets.length} ymax={0.32} width={520} height={300} label={`A cover of [0, 1] by ${sets.length} open intervals, with the function λ and its minimum ${fmt(delta, 3)}.`}>
        {(s) => (
          <>
            <line x1={s.x(0)} x2={s.x(1)} y1={s.y(0)} y2={s.y(0)} stroke="currentColor" strokeWidth={4} />
            {sets.map(([a, b], k) => {
              const y = -0.05 - 0.06 * k;
              return <line key={k} x1={s.x(a)} x2={s.x(b)} y1={s.y(y)} y2={s.y(y)} stroke={k === owner ? "var(--error)" : "var(--link)"} strokeWidth={5} opacity={0.75} />;
            })}
            <path
              d={Array.from({ length: 201 }, (_, i) => {
                const t = i / 200;
                return `${i ? "L" : "M"}${s.x(t).toFixed(1)} ${s.y(lam(t)).toFixed(1)}`;
              }).join(" ")}
              fill="none"
              stroke="var(--link)"
              strokeWidth={2}
            />
            <line x1={s.x(0)} x2={s.x(1)} y1={s.y(delta)} y2={s.y(delta)} stroke="var(--error)" strokeDasharray="4 4" />
            <circle cx={s.x(argmin)} cy={s.y(delta)} r={4} fill="var(--error)" />
            <rect x={s.x(x - delta)} y={s.y(0) - 6} width={s.x(x + delta) - s.x(x - delta)} height={12} fill="var(--error)" opacity={0.35} />
            <circle cx={s.x(x)} cy={s.y(0)} r={4} fill="var(--error)" />
          </>
        )}
      </Plot>
      <Readout>
        {`The bars below the axis are the open sets of the cover. The curve is λ(x), the radius of the largest ball about x inside a single set; its minimum over [0, 1] is the Lebesgue number δ = ${fmt(delta, 3)}, reached at x = ${fmt(argmin, 3)}. The shaded ball of radius δ about x = ${fmt(x, 2)} lies inside the set drawn in red. Every ball of radius δ about a point of [0, 1] fits in one member of the cover.`}
      </Readout>
    </Viz>
  );
}
