"use client";

import { useState } from "react";
import { Handle, type Pt, Seg, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

type Iv = [number, number];
const FAMILIES: Record<string, { label: string; sets: Iv[]; bad: number | null }> = {
  steps: { label: "(n, n + 2)", sets: Array.from({ length: 8 }, (_, i) => [i - 4, i - 2] as Iv), bad: null },
  pile: { label: "(0, 1/n)", sets: Array.from({ length: 60 }, (_, i) => [0, 1 / (i + 1)] as Iv), bad: 0 },
  chain: { label: "(1/(n + 1), 1/n)", sets: Array.from({ length: 200 }, (_, i) => [1 / (i + 2), 1 / (i + 1)] as Iv), bad: 0 },
  nest: { label: "(−n, n)", sets: Array.from({ length: 60 }, (_, i) => [-(i + 1), i + 1] as Iv), bad: 99 },
};
/** Look at a family of intervals through a movable window. */
export function LocallyFinite() {
  const [name, setName] = useState("chain");
  const [x, setX] = useState(0.6);
  const [w, setW] = useState(4);
  const fam = FAMILIES[name];
  const h = 0.8 * 0.7 ** w;
  const hits = fam.sets.filter(([a, b]) => a < x + h && b > x - h);
  const infinite = fam.bad === 99 || (fam.bad !== null && Math.abs(x - fam.bad) < h) ;
  const always = fam.bad === 99 || (fam.bad !== null && Math.abs(x - fam.bad) < 0.004);
  const clamp = (p: Pt): Pt => ({ x: Math.abs(p.x) < 0.03 ? 0 : Math.max(-2.5, Math.min(2.5, p.x)), y: 0 });
  const row = (i: number) => 0.18 + 0.16 * (name === "chain" ? i % 2 : name === "steps" ? i % 2 : Math.min(i, 9));
  return (
    <Viz label="how many sets are visible in the window?">
      <Controls>
        <Choice label="family" options={Object.keys(FAMILIES).map((v) => ({ value: v, label: FAMILIES[v].label }))} value={name} onChange={setName} />
        <Stepper label="make the window smaller" value={w} min={0} max={14} onChange={setW} />
      </Controls>
      <Stage xmin={-2.7} xmax={2.7} ymin={-0.3} ymax={2} width={640} label="A family of intervals and a window">
        {(s) => (
          <>
            <Seg a={{ x: -2.7, y: 0 }} b={{ x: 2.7, y: 0 }} s={s} width={1.5} />
            {[-2, -1, 0, 1, 2].map((v) => <text key={v} x={s.x(v)} y={s.y(-0.22)} textAnchor="middle" fontSize={12} fill="currentColor">{v}</text>)}
            <rect className="tone-c" x={s.x(x - h)} y={s.y(1.9)} width={Math.max(1.5, 2 * h * s.k)} height={1.9 * s.k} fill="currentColor" fillOpacity={0.16} stroke="currentColor" />
            {fam.sets.map(([a, b], i) => { const on = a < x + h && b > x - h; return <Seg key={i} a={{ x: Math.max(-2.7, a), y: row(i) }} b={{ x: Math.min(2.7, b), y: row(i) }} s={s} cls={on ? "tone-a" : ""} width={on ? 4 : 1.8} />; })}
            <Handle p={{ x, y: 0 }} s={s} name="x" onMove={(p) => setX(clamp(p).x)} constrain={clamp} />
          </>
        )}
      </Stage>
      <Readout>{`Window: from ${(x - h).toFixed(3)} to ${(x + h).toFixed(3)}. It meets ${infinite ? "infinitely many" : hits.length} members of the family. ${always ? "Making it smaller does not help: the family is not locally finite at this point." : infinite ? "Make it smaller." : "So at this point all is well. Try every other point, too, above all 0."}`}</Readout>
    </Viz>
  );
}
