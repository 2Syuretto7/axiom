"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

const BASES3 = {
  circle: { label: "circle", pts: Array.from({ length: 48 }, (_, i) => [Math.cos((i * Math.PI) / 24), Math.sin((i * Math.PI) / 24)]), closed: true, cone: "a disc", susp: "a sphere" },
  two: { label: "two points", pts: [[-1, 0], [1, 0]], closed: false, cone: "a segment", susp: "a circle" },
  three: { label: "three points", pts: [[-1, 0.2], [0.1, -0.9], [1, 0.3]], closed: false, cone: "a tripod", susp: "three arcs with common ends, a theta curve" },
  arc: { label: "segment", pts: Array.from({ length: 13 }, (_, i) => [-1 + i / 6, 0.4 * (-1 + i / 6)]), closed: false, cone: "a triangle, which is a disc", susp: "a disc" },
} as const;
type Base3 = keyof typeof BASES3;
/** A cylinder over a space whose ends shrink to points. */
export function ConeBuilder() {
  const [b, setB] = useState<Base3>("circle");
  const [top, setTop] = useState(1);
  const [bottom, setBottom] = useState(1);
  const { pts, closed, cone, susp } = BASES3[b];
  const discrete = b === "two" || b === "three";
  const at = (p: readonly number[], h: number) => {
    const r = h > 0 ? 1 - (1 - top) * h : 1 - (1 - bottom) * -h;
    return [250 + 120 * r * (p[0] + 0.12 * p[1]), 150 - 92 * h - 34 * r * p[1]] as const;
  };
  const levels = [-1, -0.5, 0, 0.5, 1];
  const line = (h: number) => pts.map((p) => at(p, h).join(",")).join(" ");
  const what = top === 0 && bottom === 0 ? `Both ends are points: this is the suspension, ${susp}.` : top === 0 ? `The top is one point: this is the cone, ${cone}.` : bottom === 0 ? `The bottom is one point: again a cone, ${cone}.` : "The product of the space with a segment. Shrink the top to a point.";
  return (
    <Viz label="cylinder, cone, suspension">
      <Controls>
        <Choice label="space" options={(Object.keys(BASES3) as Base3[]).map((v) => ({ value: v, label: BASES3[v].label }))} value={b} onChange={setB} />
        <Stepper label="top" value={top} min={0} max={1} step={0.25} onChange={setTop} format={(n) => fmt(n, 2)} />
        <Stepper label="bottom" value={bottom} min={0} max={1} step={0.25} onChange={setBottom} format={(n) => fmt(n, 2)} />
      </Controls>
      <svg viewBox="0 0 500 300" role="img" aria-label="Cylinder over the chosen space, with shrinking ends" style={{ width: "100%", maxWidth: 520 }}>
        {discrete ? null : [0, -1].map((h) => pts.map((p, i) => (i + 1 < pts.length || closed ? <polygon key={`${h}${i}`} points={[at(p, h), at(pts[(i + 1) % pts.length], h), at(pts[(i + 1) % pts.length], h + 1), at(p, h + 1)].map((q) => q.join(",")).join(" ")} fill="var(--link)" fillOpacity={0.09} /> : null)))}
        {pts.map((p, i) => (b === "circle" && i % 4 !== 0) || (b === "arc" && i % 2 !== 0) ? null : <polyline key={i} points={levels.map((h) => at(p, h).join(",")).join(" ")} fill="none" stroke="currentColor" strokeWidth={discrete ? 3 : 1} opacity={discrete ? 1 : 0.5} />)}
        {discrete ? null : levels.map((h) => (closed ? <polygon key={h} points={line(h)} fill="none" stroke="var(--link)" strokeWidth={Math.abs(h) === 1 ? 3 : 1.4} /> : <polyline key={h} points={line(h)} fill="none" stroke="var(--link)" strokeWidth={Math.abs(h) === 1 ? 3 : 1.4} />))}
        {pts.filter((_, i) => discrete || (i === 0 && (top === 0 || bottom === 0))).map((p, i) => [1, -1].map((h) => (discrete || (h === 1 ? top === 0 : bottom === 0) ? <circle key={`${i}${h}`} cx={at(p, h)[0]} cy={at(p, h)[1]} r={5} fill="var(--error)" /> : null)))}
      </svg>
      <Readout>{what}</Readout>
    </Viz>
  );
}
