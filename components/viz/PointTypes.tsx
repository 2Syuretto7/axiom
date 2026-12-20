"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

type Key = "open" | "closed" | "half" | "recip" | "two";
type S = {
  name: string;
  inside: (x: number) => boolean;
  /** distance from x to the set with x itself removed */
  distOther: (x: number) => number;
  /** distance from x to the complement (0 when x is not an interior point) */
  distComp: (x: number) => number;
  draw: "interval" | "recip" | "two";
  a?: number;
  b?: number;
  closedA?: boolean;
  closedB?: boolean;
  note: string;
};
const NREC = 2000;
const recipOther = (x: number) => {
  let d = Math.abs(x); // 0 is a limit of the points 1/n
  for (let n = 1; n <= NREC; n++) {
    const p = 1 / n;
    if (Math.abs(p - x) > 1e-12) d = Math.min(d, Math.abs(p - x));
  }
  return d;
};
const interval = (a: number, b: number, ca: boolean, cb: boolean, note: string, name: string): S => ({
  name,
  inside: (x) => (x > a && x < b) || (ca && Math.abs(x - a) < 1e-12) || (cb && Math.abs(x - b) < 1e-12),
  distOther: (x) => (x >= a && x <= b ? 0 : Math.min(Math.abs(x - a), Math.abs(x - b))),
  distComp: (x) => (x > a && x < b ? Math.min(x - a, b - x) : 0),
  draw: "interval",
  a,
  b,
  closedA: ca,
  closedB: cb,
  note,
});
const SETS: Record<Key, S> = {
  open: interval(0, 1, false, false, "(0, 1) is open: every point has room around it. It is not closed: 0 and 1 are limit points outside it.", "(0, 1)"),
  closed: interval(0, 1, true, true, "[0, 1] is closed: its limit points are the points of [0, 1]. It is not open: the endpoints have no room around them.", "[0, 1]"),
  half: interval(0, 1, false, true, "(0, 1] is neither open (1 has no room) nor closed (the limit point 0 is missing).", "(0, 1]"),
  recip: {
    name: "{1/n : n ∈ ℕ}",
    inside: (x) => x > 0 && Math.abs(1 / x - Math.round(1 / x)) < 1e-9,
    distOther: recipOther,
    distComp: () => 0,
    draw: "recip",
    note: "Every point 1/n is isolated, yet 0, which is not in the set, is a limit point. So the set is not closed, and it is not open either. Adding 0 gives its closure.",
  },
  two: {
    name: "{0, 1}",
    inside: (x) => Math.abs(x) < 1e-12 || Math.abs(x - 1) < 1e-12,
    distOther: (x) => Math.min(...[0, 1].filter((p) => Math.abs(p - x) > 1e-12).map((p) => Math.abs(p - x))),
    distComp: () => 0,
    draw: "two",
    note: "A finite set has no limit points at all, so it is closed (there is no limit point for it to miss), and every point is isolated.",
  },
};

/** Abbott 3.2: interior, boundary and exterior points, and limit and isolated points, of subsets of the line. */
export function PointTypes() {
  const [key, setKey] = useState<Key>("open");
  const [h, setH] = useState(50);
  const S = SETS[key];
  const x = h / 100;
  const inS = S.inside(x);
  const rIn = S.distComp(x);
  const rOther = S.distOther(x);
  const limit = rOther < 1e-9;
  const kind = rIn > 0 ? `an interior point: (x − ${fmt(rIn)}, x + ${fmt(rIn)}) lies inside the set` : !limit && !inS ? `an exterior point: (x − ${fmt(rOther)}, x + ${fmt(rOther)}) misses the set` : "a boundary point: every neighbourhood meets both the set and its complement";
  const lp = limit ? "a limit point (every neighbourhood contains other points of the set)" : inS ? `an isolated point ((x − ${fmt(rOther)}, x + ${fmt(rOther)}) contains no other point of the set)` : "not a limit point";
  const W = 520;
  const lo = -0.5;
  const hi = 1.5;
  const X = (v: number) => 20 + ((v - lo) / (hi - lo)) * (W - 40);
  const nb = rIn > 0 ? rIn : !limit && !inS ? rOther : 0.08;
  return (
    <Viz label="kinds of points">
      <Controls>
        <Choice label="Set" value={key} onChange={setKey} options={(Object.keys(SETS) as Key[]).map((k) => ({ value: k, label: SETS[k].name }))} />
        <Stepper label="x" value={h} min={-50} max={150} step={1} onChange={setH} format={(v) => fmt(v / 100)} />
      </Controls>
      <svg viewBox={`0 0 ${W} 90`} role="img" aria-label={`The set ${S.name} on the line, with the point x = ${fmt(x)}`} style={{ width: "100%", maxWidth: W }}>
        <line x1={10} x2={W - 10} y1={50} y2={50} stroke="currentColor" opacity={0.4} />
        {[-0.5, 0, 0.5, 1, 1.5].map((t) => (
          <text key={t} x={X(t)} y={78} fontSize={11} textAnchor="middle" fill="currentColor" opacity={0.6}>
            {fmt(t)}
          </text>
        ))}
        <rect x={X(x - nb)} y={38} width={X(x + nb) - X(x - nb)} height={24} fill={rIn > 0 ? "var(--success)" : !limit && !inS ? "var(--link)" : "var(--error)"} opacity={0.15} />
        {S.draw === "interval" ? (
          <>
            <line x1={X(S.a!)} x2={X(S.b!)} y1={50} y2={50} stroke="var(--link)" strokeWidth={5} />
            <circle cx={X(S.a!)} cy={50} r={5} fill={S.closedA ? "var(--link)" : "var(--canvas)"} stroke="var(--link)" strokeWidth={2} />
            <circle cx={X(S.b!)} cy={50} r={5} fill={S.closedB ? "var(--link)" : "var(--canvas)"} stroke="var(--link)" strokeWidth={2} />
          </>
        ) : S.draw === "recip" ? (
          Array.from({ length: 60 }, (_, i) => <circle key={i} cx={X(1 / (i + 1))} cy={50} r={2.5} fill="var(--link)" />)
        ) : (
          [0, 1].map((p) => <circle key={p} cx={X(p)} cy={50} r={4} fill="var(--link)" />)
        )}
        <line x1={X(x)} x2={X(x)} y1={28} y2={64} stroke="currentColor" strokeWidth={1.5} />
        <text x={X(x)} y={22} fontSize={11} textAnchor="middle" fill="currentColor">
          x
        </text>
      </svg>
      <p className="mono-line">
        x = {fmt(x)} is {inS ? "in" : "not in"} {S.name} · <span className="hot">{kind}</span>
      </p>
      <Readout>{`x is ${lp}. ${S.note}`}</Readout>
    </Viz>
  );
}
