"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";
import { SpaceView, type P3 } from "./space";

/** Distance in space as the diagonal of a box: Pythagoras twice. Also the sphere centred at P through Q. */
export function SpaceDistance() {
  const [P, setP] = useState<P3>([-1, -2, 0]);
  const [Q, setQ] = useState<P3>([2, 2, 3]);
  const [sphere, setSphere] = useState(0);
  const set = (which: "P" | "Q", i: number) => (v: number) => {
    const f = which === "P" ? setP : setQ;
    f((old) => { const n = [...old] as P3; n[i] = v; return n; });
  };
  const dx = Q[0] - P[0];
  const dy = Q[1] - P[1];
  const dz = Q[2] - P[2];
  const d1 = Math.hypot(dx, dy);
  const d = Math.hypot(dx, dy, dz);
  const C: P3 = [Q[0], Q[1], P[2]];
  const corners: P3[] = [];
  for (const a of [P[0], Q[0]]) for (const b of [P[1], Q[1]]) for (const c of [P[2], Q[2]]) corners.push([a, b, c]);
  const edges: [P3, P3][] = [];
  for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) {
    const diff = [0, 1, 2].filter((k) => corners[i][k] !== corners[j][k]).length;
    if (diff === 1) edges.push([corners[i], corners[j]]);
  }
  const names = ["x", "y", "z"];
  return (
    <Viz label="Distance in space">
      <Controls>
        {[0, 1, 2].map((i) => <Stepper key={`p${i}`} label={`P ${names[i]}`} value={P[i]} min={-3} max={3} onChange={set("P", i)} />)}
        {[0, 1, 2].map((i) => <Stepper key={`q${i}`} label={`Q ${names[i]}`} value={Q[i]} min={-3} max={3} onChange={set("Q", i)} />)}
        <Stepper label="sphere" value={sphere} min={0} max={1} onChange={setSphere} format={(v) => (v ? "shown" : "hidden")} />
      </Controls>
      <p className="mono-line">
        Δx = {dx}, Δy = {dy}, Δz = {dz} · base diagonal √(Δx² + Δy²) = {fmt(d1, 3)} · <span className="hot">|PQ| = √(Δx² + Δy² + Δz²) = {fmt(d, 3)}</span>
      </p>
      <SpaceView R={4} label={`The box with opposite corners P(${P.join(", ")}) and Q(${Q.join(", ")}), and its diagonal of length ${fmt(d, 3)}.`}>
        {(p) => {
          const circles: P3[][] = [];
          if (sphere && d > 0) {
            for (let k = 1; k < 6; k++) {
              const phi = (k * Math.PI) / 6;
              const ring: P3[] = [];
              for (let i = 0; i <= 60; i++) { const t = (i * 2 * Math.PI) / 60; ring.push([P[0] + d * Math.sin(phi) * Math.cos(t), P[1] + d * Math.sin(phi) * Math.sin(t), P[2] + d * Math.cos(phi)]); }
              circles.push(ring);
            }
            for (let k = 0; k < 6; k++) {
              const t = (k * Math.PI) / 6;
              const ring: P3[] = [];
              for (let i = 0; i <= 60; i++) { const phi = (i * 2 * Math.PI) / 60; ring.push([P[0] + d * Math.sin(phi) * Math.cos(t), P[1] + d * Math.sin(phi) * Math.sin(t), P[2] + d * Math.cos(phi)]); }
              circles.push(ring);
            }
          }
          const a = p.at(P);
          const b = p.at(Q);
          return (
            <>
              {circles.map((r, i) => <path key={`s${i}`} d={p.path(r)} fill="none" stroke="var(--link)" opacity={0.18} />)}
              {edges.map(([u, v], i) => <path key={`e${i}`} d={p.path([u, v])} stroke="currentColor" opacity={0.3} strokeDasharray="3 3" />)}
              <path d={p.path([P, [Q[0], P[1], P[2]]])} stroke="var(--error)" strokeWidth={2.2} />
              <path d={p.path([[Q[0], P[1], P[2]], C])} stroke="var(--success)" strokeWidth={2.2} />
              <path d={p.path([C, Q])} stroke="var(--link)" strokeWidth={2.2} />
              <path d={p.path([P, C])} stroke="currentColor" strokeWidth={1.4} strokeDasharray="6 3" />
              <path d={p.path([P, Q])} stroke="var(--error)" strokeWidth={3} />
              <circle cx={a.x} cy={a.y} r={4.5} fill="currentColor" />
              <circle cx={b.x} cy={b.y} r={4.5} fill="var(--error)" />
              <text x={a.x - 10} y={a.y - 8} fontSize={13} fill="currentColor">P</text>
              <text x={b.x + 8} y={b.y - 8} fontSize={13} fill="currentColor">Q</text>
            </>
          );
        }}
      </SpaceView>
      <Readout>{`Red, green, blue: the edges Δx, Δy, Δz of the box with opposite corners P and Q. The dashed diagonal of the bottom face has length √(Δx² + Δy²) by Pythagoras in that face; it is perpendicular to the vertical edge Δz, so Pythagoras again gives the thick diagonal PQ. Turn and tilt the view to see the right angles. ${sphere ? `The sphere is (x − ${P[0]})² + (y − ${P[1]})² + (z − ${P[2]})² = ${fmt(d * d, 3)}: every point at distance |PQ| from P.` : ""}`}</Readout>
    </Viz>
  );
}
