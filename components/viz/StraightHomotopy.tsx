"use client";

import { useState } from "react";
import { Handle, Label, type Pt, sampled, Seg, Stage, Trace } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

const up = (x: number) => 1.5 * (1 - (x * x) / 6.25) * (1 + 0.35 * Math.sin(1.6 * x));
const down = (x: number) => -1.1 * (1 - (x * x) / 6.25) * (1 - 0.3 * Math.sin(2 * x));
const keep = (p: Pt): Pt => ({ x: Math.min(2.3, Math.max(-2.3, p.x)), y: Math.min(1.9, Math.max(-1.6, p.y)) });
/** The straight-line homotopy between two paths, in the plane with or without a point. */
export function StraightHomotopy() {
  const [t, setT] = useState(0.3);
  const [mode, setMode] = useState("plane");
  const [hole, setHole] = useState<Pt>({ x: 0.5, y: 0.3 });
  const mid = (u: number) => (x: number) => (1 - u) * up(x) + u * down(x);
  const xs = Array.from({ length: 13 }, (_, i) => -2.5 + (5 * i) / 12);
  const hit = (up(hole.x) - hole.y) / (up(hole.x) - down(hole.x));
  const inside = mode === "hole" && hit >= 0 && hit <= 1;
  return (
    <Viz label="a straight-line homotopy">
      <Controls>
        <Choice label="space" options={[{ value: "plane", label: "the whole plane" }, { value: "hole", label: "the plane without a point" }]} value={mode} onChange={setMode} />
        <Stepper label="time t" value={t} min={0} max={1} step={0.05} onChange={setT} format={(v) => v.toFixed(2)} />
      </Controls>
      <Stage xmin={-3} xmax={3} ymin={-1.8} ymax={2.1} width={560} label="Two paths with the same ends and a path between them">
        {(s) => (
          <>
            {xs.map((x) => <Seg key={x} a={{ x, y: up(x) }} b={{ x, y: down(x) }} s={s} width={1} dash="3 4" />)}
            <Trace pts={sampled(up, -2.5, 2.5, 100)} s={s} cls="tone-a" width={2.6} />
            <Trace pts={sampled(down, -2.5, 2.5, 100)} s={s} cls="tone-c" width={2.6} />
            <Trace pts={sampled(mid(t), -2.5, 2.5, 100)} s={s} width={3.4} />
            {xs.map((x) => <circle key={`d${x}`} cx={s.x(x)} cy={s.y(mid(t)(x))} r={3} fill="currentColor" />)}
            <Label p={{ x: -1.4, y: up(-1.4) + 0.25 }} s={s} cls="tone-a">f</Label>
            <Label p={{ x: 1.6, y: down(1.6) - 0.25 }} s={s} cls="tone-c">g</Label>
            {mode === "hole" && <Handle p={hole} s={s} name="removed" onMove={(p) => setHole(keep(p))} constrain={keep} />}
          </>
        )}
      </Stage>
      <Readout>{mode === "plane" ? "Each point runs along its dashed segment from f to g. All segments lie in the plane, so this is a path homotopy." : inside ? `At time t = ${hit.toFixed(2)} the moving path would run into the removed point. This homotopy is not allowed.` : "The removed point does not lie between the two paths. No segment meets it, and the homotopy is allowed."}</Readout>
    </Viz>
  );
}
