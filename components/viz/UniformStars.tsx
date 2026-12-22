"use client";

import { useState } from "react";
import { Handle, type Pt, Seg, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

type Iv = [number, number];
const COVERS: Record<string, { label: string; rows: (n: number) => [Iv, number][] }> = {
  even: { label: "intervals (n, n + 2)", rows: () => Array.from({ length: 13 }, (_, n) => [[n - 1, n + 1], 1 + (n % 2)] as [Iv, number]) },
  thin: { label: "overlaps that become thin", rows: () => Array.from({ length: 12 }, (_, n) => [[[n, n + 1], 1], [[n - 1 / (n + 1), n + 1 / (n + 1)], 2]] as [Iv, number][]).flat() },
};
/** Does the ball round x lie in a member of the cover, for one size and all x? */
export function UniformStars() {
  const [name, setName] = useState("even");
  const [k, setK] = useState(6);
  const [x, setX] = useState(2.2);
  const r = k / 20;
  const rows = COVERS[name].rows(0);
  const inside = (t: number) => rows.some(([[a, b]]) => a <= t - r + 1e-9 && t + r <= b + 1e-9);
  const bad = Array.from({ length: 1101 }, (_, i) => i / 100).filter((t) => !inside(t));
  const snap = (p: Pt): Pt => ({ x: Math.min(10.9, Math.max(0, p.x)), y: 0 });
  return (
    <Viz label="is the cover uniform?">
      <Controls>
        <Choice label="cover" options={Object.keys(COVERS).map((v) => ({ value: v, label: COVERS[v].label }))} value={name} onChange={setName} />
        <Stepper label="radius r" value={k} min={1} max={20} onChange={setK} format={(v) => (v / 20).toFixed(2)} />
      </Controls>
      <Stage xmin={-0.6} xmax={11.6} ymin={-0.8} ymax={2.6} width={640} label="A cover of the line and a ball round x">
        {(s) => (
          <>
            {rows.map(([[a, b], y], i) => { const on = a <= x - r + 1e-9 && x + r <= b + 1e-9; return <Seg key={i} a={{ x: a + 0.03, y: 0.3 + 0.75 * y + (name === "even" ? 0 : 0) }} b={{ x: b - 0.03, y: 0.3 + 0.75 * y }} s={s} cls={on ? "tone-a" : ""} width={on ? 7 : 3} />; })}
            <Seg a={{ x: -0.6, y: 0 }} b={{ x: 11.6, y: 0 }} s={s} width={1.5} />
            {bad.map((t) => <Seg key={t} a={{ x: t - 0.006, y: -0.35 }} b={{ x: t + 0.006, y: -0.35 }} s={s} cls="tone-c" width={7} />)}
            <Seg a={{ x: x - r, y: 0 }} b={{ x: x + r, y: 0 }} s={s} cls={inside(x) ? "tone-a" : "tone-c"} width={7} />
            <Handle p={{ x, y: 0 }} s={s} name="x" onMove={(p) => setX(snap(p).x)} constrain={snap} />
          </>
        )}
      </Stage>
      <Readout>{`The ball D[x] of radius ${r.toFixed(2)} ${inside(x) ? "lies in a member of the cover" : "does not lie in one member of the cover"}. ${bad.length === 0 ? "This radius works at all x: the cover is uniform." : `The red places below the line are those where this radius is too large. ${name === "thin" ? "A smaller radius helps for a while, but further out it fails again." : "Try a smaller radius."}`}`}</Readout>
    </Viz>
  );
}
