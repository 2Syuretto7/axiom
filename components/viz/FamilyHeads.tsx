"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

/** Ross and Peköz, section 1.2: points of a circle form families under steps of one radian; the heads form a set without a probability. */
export function FamilyHeads() {
  const [n, setN] = useState(6);
  const [a, setA] = useState(30);
  const t0 = (a * Math.PI) / 180;
  const at = (k: number) => [150 + 110 * Math.cos(t0 - k), 150 - 110 * Math.sin(t0 - k)];
  const pts = Array.from({ length: n + 1 }, (_, k) => k);
  const angles = pts.map((k) => (((t0 - k) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)).sort((x, y) => x - y);
  let gap = angles[0] + 2 * Math.PI - angles[angles.length - 1];
  let close = n === 0 ? 2 * Math.PI : gap;
  for (let i = 1; i < angles.length; i++) {
    gap = Math.max(gap, angles[i] - angles[i - 1]);
    close = Math.min(close, angles[i] - angles[i - 1]);
  }
  return (
    <Viz label="one family">
      <Controls>
        <Stepper label="one member stands at" value={a} min={0} max={350} step={10} format={(v) => `${v}°`} onChange={setA} />
        <button type="button" className="viz-button" onClick={() => setN(Math.min(400, n + 1))}>
          one step more
        </button>
        <button type="button" className="viz-button" onClick={() => setN(Math.min(400, n < 20 ? n + 20 : n * 2))}>
          many more
        </button>
        <button type="button" className="viz-button" onClick={() => setN(0)}>
          begin again
        </button>
      </Controls>
      <svg viewBox="0 0 300 300" role="img" aria-label="Points on a circle, each one radian from the one before" style={{ width: "100%", maxWidth: 320, display: "block", margin: "0 auto" }}>
        <circle cx={150} cy={150} r={110} fill="none" stroke="currentColor" opacity={0.4} />
        {pts.slice(1).map((k) => {
          const [x, y] = at(k);
          const [x0, y0] = at(k - 1);
          return n <= 12 ? <line key={`l${k}`} x1={x0} y1={y0} x2={x} y2={y} stroke="currentColor" opacity={0.25} /> : null;
        })}
        {pts.map((k) => {
          const [x, y] = at(k);
          return <circle key={k} cx={x} cy={y} r={k === 0 ? 6 : n > 100 ? 2 : 4} fill={k === 0 ? "var(--error)" : "var(--link)"} />;
        })}
        {n <= 12
          ? pts.map((k) => (
              <text key={`t${k}`} x={150 + 130 * Math.cos(t0 - k)} y={155 - 130 * Math.sin(t0 - k)} textAnchor="middle" fontSize={12} fill="currentColor">
                {k}
              </text>
            ))
          : null}
      </svg>
      <Readout>
        {n} {n === 1 ? "step" : "steps"} of one radian from the red point: {n + 1} different members of its family. The two closest are {close.toFixed(4)} apart, and the largest gap is {gap.toFixed(4)}. No step ever comes back to the start, and the family has members in every arc.
      </Readout>
    </Viz>
  );
}
