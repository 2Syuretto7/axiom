"use client";

import { useState } from "react";
import { Stage, Trace } from "./geo";
import { arcs, crossings, KNOTS, type P3 } from "./knots";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

const pick = (name: string, n: number): P3[] => { const p = KNOTS[name].pts; return Array.from({ length: n }, (_, i) => p[Math.floor((i * p.length) / n)]); };
const STICKS: Record<string, P3[]> = { trefoil: pick("trefoil", 15), eight: pick("eight", 20), five: pick("five", 20) };
const RAD = Math.PI / 180;
/** Look at the knot after a turn about the z-axis and a tilt. */
const view = (p: P3, turn: number, tilt: number): P3 => {
  const [a, b] = [turn * RAD, tilt * RAD];
  const y = p[0] * Math.sin(a) + p[1] * Math.cos(a);
  return [p[0] * Math.cos(a) - p[1] * Math.sin(a), y * Math.cos(b) - 1.4 * p[2] * Math.sin(b), y * Math.sin(b) + 1.4 * p[2] * Math.cos(b)];
};
/** The least distance of a vertex from an edge that does not contain it, in the picture. */
function closest(pts: P3[]): number {
  const n = pts.length;
  return Math.min(...pts.flatMap((p, i) => pts.map((q, j) => {
    const r = pts[(j + 1) % n];
    if (i === j || i === (j + 1) % n) return 9;
    const [dx, dy] = [r[0] - q[0], r[1] - q[1]];
    const u = Math.max(0, Math.min(1, ((p[0] - q[0]) * dx + (p[1] - q[1]) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(p[0] - q[0] - u * dx, p[1] - q[1] - u * dy);
  })));
}
/** Turn a polygonal knot and count the crossings of its shadow. */
export function KnotProjection() {
  const [kind, setKind] = useState("trefoil");
  const [turn, setTurn] = useState(20);
  const [tilt, setTilt] = useState(50);
  const sticks = STICKS[kind];
  const pts = sticks.map((p) => view(p, turn, tilt));
  const nice = closest(pts) > 0.012;
  const cs = crossings(pts);
  const spoil = () => {
    const [p, q, r] = [sticks[0], sticks[Math.floor(sticks.length / 2)], sticks[Math.floor(sticks.length / 2) + 1]];
    const d = [0, 1, 2].map((k) => (p[k] - (q[k] + r[k]) / 2) * (k === 2 ? 1.4 : 1));
    setTurn(((Math.atan2(d[0], d[1]) / RAD) + 360) % 360);
    setTilt(Math.atan2(Math.hypot(d[0], d[1]), d[2]) / RAD);
  };
  const { lines } = arcs(pts, nice ? 0.13 : 0);
  return (
    <Viz label="the shadow of a knot">
      <Controls>
        <Choice label="knot" options={Object.keys(STICKS).map((v) => ({ value: v, label: KNOTS[v].label }))} value={kind} onChange={setKind} />
        <Stepper label="turn" value={turn} min={-360} max={720} step={10} onChange={setTurn} format={(v) => `${Math.round(v)}°`} />
        <Stepper label="tilt" value={tilt} min={-180} max={180} step={10} onChange={setTilt} format={(v) => `${Math.round(v)}°`} />
        <button type="button" className="viz-button" onClick={spoil}>A bad direction</button>
      </Controls>
      <Stage xmin={-3.7} xmax={3.7} ymin={-3.4} ymax={3.4} width={500} label="A polygonal knot seen from the chosen direction">
        {(s) => (
          <>
            {lines.map((l, i) => <Trace key={i} pts={l} s={s} cls="tone-a" width={5} />)}
            {pts.map((p, i) => <circle key={i} cx={s.x(p[0])} cy={s.y(p[1])} r={3.6} fill="currentColor" />)}
            {cs.map((c, i) => <circle key={i} cx={s.x(c.p.x)} cy={s.y(c.p.y)} r={12} className="tone-c" fill="none" stroke="currentColor" strokeWidth={1.3} opacity={0.7} />)}
          </>
        )}
      </Stage>
      <Readout>{nice ? `A nice projection with ${cs.length} ${cs.length === 1 ? "crossing" : "crossings"}. Turn and tilt: the number of crossings changes, the knot does not.` : "Not nice: a vertex lies on another edge in the picture. We cannot say which strand is above. Turn a little."}</Readout>
    </Viz>
  );
}
