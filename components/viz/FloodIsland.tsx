"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

type Pt = { x: number; y: number };

/** A 3 by 4 grid of watchtowers, one square split by a diagonal dam, and a pier sticking out to sea. */
const POS: Pt[] = [];
for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) POS.push({ x: 40 + 75 * c, y: 40 + 75 * r });
POS.push({ x: 335, y: 115 });

const EDGES: [number, number][] = [];
for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) EDGES.push([4 * r + c, 4 * r + c + 1]);
for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) EDGES.push([4 * r + c, 4 * r + c + 4]);
EDGES.push([0, 5]);
EDGES.push([7, 12]);

const key = (a: number, b: number) => (a < b ? `${a}-${b}` : `${b}-${a}`);

/** The dry basins, each given by its corners in order. */
const BASINS: number[][] = [[0, 1, 5], [0, 5, 4]];
for (let r = 0; r < 2; r++)
  for (let c = 0; c < 3; c++) {
    if (r === 0 && c === 0) continue;
    const a = 4 * r + c;
    BASINS.push([a, a + 1, a + 5, a + 4]);
  }

const sides = (b: number[]) => b.map((v, i) => key(v, b[(i + 1) % b.length]));

/** Lovász's flooding order: blow up a dam with sea on one side and a dry basin on the other. */
function plan(): { dam: string; basin: number }[] {
  const flooded = new Set<number>();
  const blown = new Set<string>();
  const inBasin = new Set(BASINS.flatMap(sides));
  const seaDams = new Set(EDGES.map(([a, b]) => key(a, b)).filter((k) => BASINS.filter((b) => sides(b).includes(k)).length < 2));
  const out: { dam: string; basin: number }[] = [];
  while (flooded.size < BASINS.length) {
    let done = false;
    for (let i = 0; i < BASINS.length && !done; i++) {
      if (flooded.has(i)) continue;
      for (const s of sides(BASINS[i])) {
        const other = BASINS.findIndex((b, j) => j !== i && sides(b).includes(s));
        const wet = other === -1 ? seaDams.has(s) && inBasin.has(s) : flooded.has(other);
        if (wet && !blown.has(s)) {
          blown.add(s);
          flooded.add(i);
          out.push({ dam: s, basin: i });
          done = true;
          break;
        }
      }
    }
    if (!done) break;
  }
  return out;
}

const PLAN = plan();

/** Lovász 12.1: flood the island one basin at a time; the dams left standing form a tree. */
export function FloodIsland() {
  const [k, setK] = useState(0);
  const steps = PLAN.slice(0, k);
  const blown = new Set(steps.map((s) => s.dam));
  const wet = new Set(steps.map((s) => s.basin));
  const v = POS.length;
  const e = EDGES.length;
  const f = BASINS.length + 1;
  return (
    <Viz label="Flooding the island">
      <Controls>
        <Stepper label="dams blown up" value={k} min={0} max={PLAN.length} onChange={setK} />
      </Controls>
      <svg viewBox="0 0 370 230" style={{ width: "100%", maxWidth: 480, display: "block", margin: "0 auto" }} role="img" aria-label="a map of dams and watchtowers, with flooded basins shaded">
        <rect x={0} y={0} width={370} height={230} fill="var(--link)" fillOpacity={0.12} />
        {BASINS.map((b, i) => (
          <polygon key={i} points={b.map((x) => `${POS[x].x},${POS[x].y}`).join(" ")} fill={wet.has(i) ? "var(--link)" : "var(--canvas)"} fillOpacity={wet.has(i) ? 0.12 : 1} stroke="none" />
        ))}
        {EDGES.map(([a, b]) => {
          const gone = blown.has(key(a, b));
          return (
            <line
              key={key(a, b)}
              x1={POS[a].x}
              y1={POS[a].y}
              x2={POS[b].x}
              y2={POS[b].y}
              stroke={gone ? "var(--error)" : "currentColor"}
              strokeWidth={gone ? 1.2 : 2.4}
              strokeDasharray={gone ? "4 4" : undefined}
            />
          );
        })}
        {POS.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={5} fill="currentColor" />
        ))}
      </svg>
      <Readout>
        {v} watchtowers, {e} dams, {f} basins counting the sea: {f} + {v} = {e} + 2. Dams blown up: {k}; dams standing: {e - k}.
        {k === PLAN.length
          ? ` All ${f - 1} dry basins are flooded. The ${e - k} dams left contain no cycle and still connect all ${v} towers, so they form a tree with ${v} − 1 = ${v - 1} edges. Hence e = (f − 1) + (v − 1).`
          : " Each step blows up a dam with water on one side and a dry basin on the other."}
      </Readout>
    </Viz>
  );
}
