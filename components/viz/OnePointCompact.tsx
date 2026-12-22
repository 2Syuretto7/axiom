"use client";

import { useState } from "react";
import { Label, type Pt, Stage, Trace } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

const ENDS: Record<string, { label: string; result: string; ends: number; kind: "line" | "dots" | "two" }> = {
  line: { label: "the line", result: "a circle", ends: 2, kind: "line" },
  half: { label: "[0, 1)", result: "a closed interval: ∞ is the missing end point", ends: 1, kind: "line" },
  two: { label: "two open intervals", result: "two circles that touch at ∞, a figure eight", ends: 4, kind: "two" },
  dots: { label: "the natural numbers", result: "a convergent sequence with its limit", ends: 1, kind: "dots" },
};
/** Draw the ends of a space together to one new point. */
export function OnePointCompact() {
  const [name, setName] = useState("line");
  const [t, setT] = useState(4);
  const [c, setC] = useState(6);
  const sp = ENDS[name];
  const b = t / 10;
  const cut = c / 10;
  const mix = (p: Pt, q: Pt): Pt => ({ x: p.x + b * (q.x - p.x), y: p.y + b * (q.y - p.y) });
  const inf: Pt = { x: 0, y: 1.6 };
  /** Position of the parameter u in (−1, 1) on branch k. */
  const at = (u: number, k: number): Pt => {
    if (name === "line") return mix({ x: 2.8 * u, y: -1 }, { x: 1.3 * Math.sin(Math.PI * u), y: 0.3 - 1.3 * Math.cos(Math.PI * u) });
    if (name === "half") return mix({ x: -2.5 + 2.5 * (u + 1), y: -1 }, { x: -2.2 * (1 - (u + 1) / 2), y: -1 + 2.6 * ((u + 1) / 2) ** 1.5 });
    if (name === "two") { const g = k === 0 ? -1 : 1; const a = Math.PI * u; return mix({ x: g * (1.5 + 1.25 * u * g), y: -1 }, { x: g * 0.95 * (1 + Math.cos(a)) , y: 1.6 - 1 * Math.sin(a) * g * -1 }); }
    return { x: 0, y: 0 };
  };
  const branches = name === "two" ? [0, 1] : [0];
  const pts = (k: number, a: number, z: number) => Array.from({ length: 81 }, (_, i) => at(a + ((z - a) * i) / 80, k));
  const dots = Array.from({ length: 24 }, (_, i) => i + 1);
  const dotAt = (n: number): Pt => mix({ x: -2.8 + 0.235 * n, y: -1 }, { x: -2.6 / n, y: -1 + 2.6 * (1 - 1 / n) });
  const from = Math.max(2, Math.round(cut * 14));
  return (
    <Viz label="one new point at infinity">
      <Controls>
        <Choice label="space X" options={Object.keys(ENDS).map((v) => ({ value: v, label: ENDS[v].label }))} value={name} onChange={setName} />
        <Stepper label="draw together" value={t} min={0} max={10} onChange={setT} format={(v) => `${v * 10} %`} />
        <Stepper label="compact part taken away" value={c} min={1} max={9} onChange={setC} format={(v) => `${v * 10} %`} />
      </Controls>
      <Stage xmin={-3.1} xmax={3.1} ymin={name === "two" ? -1.5 : -1.5} ymax={name === "two" ? 2.9 : 2.1} width={520} label="The space and the new point">
        {(s) => (
          <>
            {sp.kind === "dots"
              ? dots.map((n) => <circle key={n} className={n > from ? "tone-c" : "tone-a"} cx={s.x(dotAt(n).x)} cy={s.y(dotAt(n).y)} r={4} fill="currentColor" />)
              : branches.map((k) => (
                <g key={k}>
                  <Trace pts={pts(k, -1, 1)} s={s} cls="tone-a" width={3} />
                  {name !== "half" && <Trace pts={pts(k, -1, -cut)} s={s} cls="tone-c" width={5} />}
                  <Trace pts={pts(k, name === "half" ? 2 * cut - 1 : cut, 1)} s={s} cls="tone-c" width={5} />
                </g>
              ))}
            <circle cx={s.x(inf.x)} cy={s.y(inf.y)} r={7} fill={t === 10 ? "var(--error)" : "var(--canvas)"} stroke="var(--error)" strokeWidth={2} />
            <Label p={{ x: 0.25, y: inf.y + 0.12 }} s={s}>∞</Label>
          </>
        )}
      </Stage>
      <Readout>{`Red: a neighbourhood of ∞, namely ∞ together with everything outside a compact subset of X. In X it consists of ${sp.kind === "dots" ? `all numbers greater than ${from}` : `${sp.ends} end piece${sp.ends > 1 ? "s" : ""}`}. The result is ${sp.result}.`}</Readout>
    </Viz>
  );
}
