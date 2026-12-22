"use client";

import { useState } from "react";
import { Dot, Label, Poly, type Pt, Seg, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

const CURVES: Record<string, { label: string; strips: { v: boolean; at: number; tones: [string, string] }[]; thick: string; cut: string }> = {
  m: { label: "y = 1/2", strips: [{ v: false, at: 0.5, tones: ["tone-c", "tone-c"] }], thick: "The side x = 1 is glued upside down, so the lower edge of the strip goes on as the upper one. There is one red edge circle: a Möbius strip.", cut: "One hole. Close it with one disc: V − E + F grows from 0 to 1, and we have the projective plane." },
  v: { label: "x = 1/2", strips: [{ v: true, at: 0.5, tones: ["tone-c", "tone-a"] }], thick: "Top and bottom are glued without a flip. The strip has two edge circles, one red and one blue: a cylinder. The rest is connected, since the outer parts are glued along x = 0 and x = 1.", cut: "Two holes. Close them with two discs: V − E + F grows from 0 to 2, and we have the sphere." },
  q: { label: "y = 1/4 and 3/4", strips: [{ v: false, at: 0.25, tones: ["tone-c", "tone-a"] }, { v: false, at: 0.75, tones: ["tone-a", "tone-c"] }], thick: "The two segments form one closed curve, because the point at the height 1/4 on the right is the point at 3/4 on the left. Its strip has two edge circles: a cylinder. But the curve separates the middle part from the rest.", cut: "The surface has fallen into two Möbius strips. Closed with discs they are two projective planes. This is not a surgery in our sense." },
};
/** Three closed curves on the Klein bottle, thickened and cut out. */
export function KleinSurgery() {
  const [key, setKey] = useState("m");
  const [stage, setStage] = useState("strip");
  const [t, setT] = useState(6);
  const c = CURVES[key];
  const L = 4;
  const h = 0.09;
  const P = (x: number, y: number): Pt => ({ x: L * x, y: L * y });
  const u = t / 24;
  const second = key === "q" && u >= 0.5;
  const walk = key === "v" ? P(0.5, u) : key === "m" ? P(u, 0.5) : P(second ? 2 * u - 1 : 2 * u, second ? 0.75 : 0.25);
  const tri = (p: Pt, d: Pt): Pt[] => [{ x: p.x + 0.16 * d.x, y: p.y + 0.16 * d.y }, { x: p.x - 0.1 * d.x - 0.12 * d.y, y: p.y - 0.1 * d.y + 0.12 * d.x }, { x: p.x - 0.1 * d.x + 0.12 * d.y, y: p.y - 0.1 * d.y - 0.12 * d.x }];
  return (
    <Viz label="surgery on the Klein bottle">
      <Controls>
        <Choice label="curve" options={Object.keys(CURVES).map((v) => ({ value: v, label: CURVES[v].label }))} value={key} onChange={setKey} />
        <Choice label="show" options={[{ value: "curve", label: "the curve" }, { value: "strip", label: "thickened" }, { value: "cut", label: "cut out" }]} value={stage} onChange={setStage} />
        <Stepper label="walk along the curve" value={t} min={0} max={24} onChange={setT} format={(v) => `${Math.round((100 * v) / 24)} %`} />
      </Controls>
      <Stage xmin={-0.7} xmax={4.7} ymin={-0.6} ymax={4.6} width={440} label="The square of the Klein bottle with a curve and its neighbourhood">
        {(s) => (
          <>
            <Poly pts={[P(0, 0), P(1, 0), P(1, 1), P(0, 1)]} s={s} fill="currentColor" opacity={0.09} width={1.5} />
            <Poly pts={tri(P(0.5, 0), { x: 1, y: 0 })} s={s} fill="currentColor" opacity={1} width={0.5} />
            <Poly pts={tri(P(0.5, 1), { x: 1, y: 0 })} s={s} fill="currentColor" opacity={1} width={0.5} />
            {[0.375, 0.625].map((o) => <g key={o}><Poly pts={tri(P(0, o), { x: 0, y: 1 })} s={s} fill="currentColor" opacity={1} width={0.5} /><Poly pts={tri(P(1, o), { x: 0, y: -1 })} s={s} fill="currentColor" opacity={1} width={0.5} /></g>)}
            {c.strips.map((b, i) => { const [p, q] = [b.at - h, b.at + h]; const box = b.v ? [P(p, 0), P(q, 0), P(q, 1), P(p, 1)] : [P(0, p), P(1, p), P(1, q), P(0, q)]; const line = (v: number) => (b.v ? [P(v, 0), P(v, 1)] : [P(0, v), P(1, v)]); return <g key={i}>
              {stage === "strip" && <Poly pts={box} s={s} fill="currentColor" opacity={0.22} width={0} />}
              {stage === "cut" && <polygon points={box.map((o) => `${s.x(o.x)},${s.y(o.y)}`).join(" ")} fill="var(--canvas)" />}
              {stage !== "curve" && <><Seg a={line(p)[0]} b={line(p)[1]} s={s} cls={b.tones[0]} width={3.4} /><Seg a={line(q)[0]} b={line(q)[1]} s={s} cls={b.tones[1]} width={3.4} /></>}
              {stage !== "cut" && <Seg a={line(b.at)[0]} b={line(b.at)[1]} s={s} width={2} dash={stage === "strip" ? "5 4" : undefined} />}
            </g>; })}
            {stage !== "cut" && <Dot p={walk} s={s} />}
            <Label p={{ x: 2, y: -0.42 }} s={s}>x</Label>
            <Label p={{ x: -0.4, y: 2 }} s={s}>y</Label>
          </>
        )}
      </Stage>
      <Readout>{stage === "cut" ? c.cut : stage === "strip" ? c.thick : key === "q" ? "Walk to the right end: you return on the left at the other height, and only after the second walk you are back." : "Walk along the curve. After one passage you are back at the start."}</Readout>
    </Viz>
  );
}
