"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Key = "disk" | "closed" | "parab" | "punct";
const SETS: Record<Key, { name: string; inside: (x: number, y: number) => boolean; dist: (x: number, y: number) => number; open: boolean }> = {
  disk: { name: "x² + y² < 4", inside: (x, y) => x * x + y * y < 4, dist: (x, y) => Math.abs(2 - Math.hypot(x, y)), open: true },
  closed: { name: "|x| ≤ 1.5, |y| ≤ 1.5", inside: (x, y) => Math.abs(x) <= 1.5 && Math.abs(y) <= 1.5, dist: (x, y) => boxDist(x, y), open: false },
  parab: { name: "y > x² − 2", inside: (x, y) => y > x * x - 2, dist: (x, y) => parabDist(x, y), open: true },
  punct: { name: "0 < x² + y² < 4", inside: (x, y) => x * x + y * y < 4 && x * x + y * y > 0, dist: (x, y) => Math.min(Math.abs(2 - Math.hypot(x, y)), Math.hypot(x, y)), open: true },
};

function boxDist(x: number, y: number) {
  const dx = Math.max(Math.abs(x) - 1.5, 0);
  const dy = Math.max(Math.abs(y) - 1.5, 0);
  if (dx > 0 || dy > 0) return Math.hypot(dx, dy);
  return Math.min(1.5 - Math.abs(x), 1.5 - Math.abs(y));
}

function parabDist(x: number, y: number) {
  let best = Infinity;
  for (let i = 0; i <= 2000; i++) {
    const t = -3 + (6 * i) / 2000;
    best = Math.min(best, Math.hypot(x - t, y - (t * t - 2)));
  }
  return best;
}

/** Interior, exterior and boundary points: the largest ball about a point that stays inside the set, or outside it. */
export function InteriorBall() {
  const [key, setKey] = useState<Key>("disk");
  const [px, setPx] = useState(10);
  const [py, setPy] = useState(5);
  const S = SETS[key];
  const x = px / 10;
  const y = py / 10;
  const r = S.dist(x, y);
  const inS = S.inside(x, y);
  const kind = r < 1e-9 ? "boundary" : inS ? "interior" : "exterior";
  const G = 40;
  const cells: { x: number; y: number }[] = [];
  for (let i = 0; i < G; i++)
    for (let j = 0; j < G; j++) {
      const cx = -3 + (6 * (i + 0.5)) / G;
      const cy = -3 + (6 * (j + 0.5)) / G;
      if (S.inside(cx, cy)) cells.push({ x: cx, y: cy });
    }
  const w = 6 / G;
  return (
    <Viz label="Interior, exterior and boundary points">
      <Controls>
        <Choice<Key> label="Set S" value={key} onChange={setKey} options={(Object.keys(SETS) as Key[]).map((k) => ({ value: k, label: SETS[k].name }))} />
        <Stepper label="x" value={px} min={-30} max={30} onChange={setPx} format={(v) => fmt(v / 10, 1)} />
        <Stepper label="y" value={py} min={-30} max={30} onChange={setPy} format={(v) => fmt(v / 10, 1)} />
      </Controls>
      <Plot xmin={-3} xmax={3} ymin={-3} ymax={3} width={360} height={360} label={`The set ${S.name}, and the point (${fmt(x, 1)}, ${fmt(y, 1)}), which is a ${kind} point.`}>
        {(s) => (
          <>
            {cells.map((c, k) => (
              <rect key={k} x={s.x(c.x - w / 2).toFixed(1)} y={s.y(c.y + w / 2).toFixed(1)} width={(s.x(w) - s.x(0)).toFixed(1)} height={(s.x(w) - s.x(0)).toFixed(1)} fill="var(--link)" opacity={0.18} />
            ))}
            {r > 1e-9 && <circle cx={s.x(x)} cy={s.y(y)} r={s.x(r) - s.x(0)} fill="none" stroke={inS ? "var(--success)" : "var(--error)"} strokeWidth={2} />}
            <circle cx={s.x(x)} cy={s.y(y)} r={4} fill={kind === "boundary" ? "var(--error)" : "currentColor"} />
          </>
        )}
      </Plot>
      <p className="mono-line">
        point ({fmt(x, 1)}, {fmt(y, 1)}) · {inS ? "in S" : "not in S"} · largest ball radius {fmt(r, 3)} · {kind}
      </p>
      <Readout>
        {kind === "interior"
          ? `The ball of radius ${fmt(r, 3)} about the point lies inside S, so the point is interior. Any smaller radius works too; what matters is that some positive radius does.`
          : kind === "exterior"
            ? `The ball of radius ${fmt(r, 3)} misses S entirely, so the point is exterior to S.`
            : `Every ball about this point, however small, meets both S and its complement, so it is a boundary point. ${inS ? "It belongs to S, so S is not open." : S.open ? "It is not in S, which is consistent with S being open." : "It is not in S."}`}
      </Readout>
    </Viz>
  );
}
