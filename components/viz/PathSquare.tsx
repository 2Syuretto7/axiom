"use client";

import { useState } from "react";
import { Dot, Label, Poly, type Pt, Seg, Stage, Trace } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

const RULE: Record<string, { label: string; cuts: (t: number) => number[]; names: string[]; cls: string[] }> = {
  assoc: { label: "(f * g) * h and f * (g * h)", cuts: (t) => [(1 + t) / 4, (2 + t) / 4], names: ["f", "g", "h"], cls: ["tone-a", "tone-c", ""] },
  unit: { label: "e * f and f", cuts: (t) => [(1 - t) / 2], names: ["wait", "f"], cls: ["", "tone-a"] },
  inverse: { label: "f * f̄ and e", cuts: (t) => [(1 - t) / 2, (1 + t) / 2], names: ["f", "wait", "f̄"], cls: ["tone-a", "", "tone-c"] },
};
const PTS: Pt[] = [{ x: 0, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 0.1 }, { x: 3, y: 1 }];
const way = (i: number, u: number): Pt => {
  const [a, b] = [PTS[i], PTS[i + 1]];
  return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u + 0.45 * Math.sin(Math.PI * u) * (i % 2 ? -1 : 1) };
};
/** The squares behind the group laws, with the path that belongs to a horizontal line. */
export function PathSquare() {
  const [rule, setRule] = useState("assoc");
  const [t, setT] = useState(0.4);
  const [q, setQ] = useState(0.45);
  const R = RULE[rule];
  const c = [0, ...R.cuts(t), 1];
  const S = 2.6;
  const at = (u: number): { p: Pt; part: number } => {
    let i = 0;
    while (i < c.length - 2 && u > c[i + 1]) i++;
    const v = c[i + 1] > c[i] ? (u - c[i]) / (c[i + 1] - c[i]) : 0;
    if (rule === "assoc") return { p: way(i, v), part: i };
    if (rule === "unit") return { p: i === 0 ? way(0, 0) : way(0, v), part: i };
    return { p: way(0, i === 0 ? 2 * u : i === 1 ? 1 - t : 2 * (1 - u)), part: i };
  };
  const pos = (p: Pt): Pt => ({ x: 3.5 + p.x * (rule === "assoc" ? 1 : 2.4), y: 0.6 + p.y * (rule === "assoc" ? 1 : 1.4) });
  const strip = (i: number): Pt[] => {
    const e = (u: number, k: number) => [0, ...R.cuts(u), 1][k];
    return [{ x: S * e(0, i), y: 0 }, { x: S * e(0, i + 1), y: 0 }, { x: S * e(1, i + 1), y: S }, { x: S * e(1, i), y: S }];
  };
  const now = at(q);
  return (
    <Viz label="squares behind the group laws">
      <Controls>
        <Choice label="rule" options={Object.keys(RULE).map((v) => ({ value: v, label: RULE[v].label }))} value={rule} onChange={setRule} />
        <Stepper label="height t" value={t} min={0} max={1} step={0.1} onChange={setT} format={(v) => v.toFixed(1)} />
        <Stepper label="time s" value={q} min={0} max={1} step={0.05} onChange={setQ} format={(v) => v.toFixed(2)} />
      </Controls>
      <Stage xmin={-0.3} xmax={6.9} ymin={-0.4} ymax={3} width={640} label="The square with slanted borders and the path at height t">
        {(s) => (
          <>
            {R.names.map((n, i) => <Poly key={i} pts={strip(i)} s={s} cls={R.cls[i]} fill="currentColor" opacity={n === "wait" ? 0.05 : 0.2} width={1.2} />)}
            {R.names.map((n, i) => { const w = strip(i); return <Label key={`l${i}`} p={{ x: (w[0].x + w[1].x + w[2].x + w[3].x) / 4, y: rule === "inverse" && n !== "wait" ? 0.35 : rule === "unit" && n === "wait" ? 0.35 : rule === "inverse" ? 2.1 : 1.3 }} s={s}>{n}</Label>; })}
            <Seg a={{ x: 0, y: S * t }} b={{ x: S, y: S * t }} s={s} width={3} />
            <Dot p={{ x: S * q, y: S * t }} s={s} />
            <Label p={{ x: S / 2, y: -0.2 }} s={s}>s</Label>
            <Label p={{ x: -0.16, y: S / 2 }} s={s}>t</Label>
            {(rule === "assoc" ? [0, 1, 2] : [0]).map((i) => <Trace key={i} pts={Array.from({ length: 41 }, (_, k) => pos(way(i, k / 40)))} s={s} cls={rule === "assoc" ? R.cls[i] : "tone-a"} width={1.6} />)}
            <Trace pts={Array.from({ length: 121 }, (_, k) => pos(at((q * k) / 120).p))} s={s} width={4} />
            <Dot p={pos(way(0, 0))} s={s} name="x" />
            <Dot p={pos(now.p)} s={s} />
          </>
        )}
      </Stage>
      <Readout>{`At height t = ${t.toFixed(1)} and time s = ${q.toFixed(2)} the point ${R.names[now.part] === "wait" ? "waits" : `runs through ${R.names[now.part]}`}. ${rule === "assoc" ? "Only the timetable changes with t, not the road." : rule === "unit" ? "The waiting time shrinks to nothing as t grows." : `It goes only ${Math.round(100 * (1 - t))} per cent of the way along f before it turns back.`}`}</Readout>
    </Viz>
  );
}
