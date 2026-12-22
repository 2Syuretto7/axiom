"use client";

import { useState } from "react";
import { Handle, Stage } from "./geo";
import { Choice, Controls, Readout, Viz } from "./parts";
import { curve, fmt } from "./plot";

const FUNS = {
  square: { label: "x²", f: (x: number) => x * x, cuts: (v: number) => (v >= 0 ? [Math.sqrt(v), -Math.sqrt(v)] : []) },
  step: { label: "0 for x < 0, 1 for x ≥ 0", f: (x: number) => (x < 0 ? 0 : 1), cuts: () => [0] },
  id: { label: "x", f: (x: number) => x, cuts: (v: number) => [v] },
  jump: { label: "x, and x + 1 for x > 0", f: (x: number) => (x > 0 ? x + 1 : x), cuts: (v: number) => [v, v - 1, 0] },
} as const;
type Fun = keyof typeof FUNS;
/** The preimage of a movable open set, tested for openness point by point. */
export function PreimageOpen() {
  const [name, setName] = useState<Fun>("step");
  const [from, setFrom] = useState("usual");
  const [to, setTo] = useState("usual");
  const [a, setA] = useState(0.4);
  const [b, setB] = useState(1.6);
  const { f, cuts } = FUNS[name];
  const inV = (v: number) => (to === "rays" ? v > a : to === "lower" ? v >= a - 1e-12 && v < b - 1e-12 : v > a + 1e-12 && v < b - 1e-12);
  const inP = (x: number) => inV(f(x));
  const candidates = [...cuts(a), ...cuts(b)];
  const bad = candidates.find((x) => {
    const here = Math.abs(f(x) - a) < 1e-9 ? to === "lower" : Math.abs(f(x) - b) < 1e-9 ? to === "rays" : inP(x);
    return here && (!inP(x + 1e-6) || (from === "usual" && !inP(x - 1e-6)));
  });
  const xs = Array.from({ length: 481 }, (_, i) => -2.4 + i / 100);
  const V = to === "rays" ? `(${fmt(a, 2)}, ∞)` : to === "lower" ? `[${fmt(a, 2)}, ${fmt(b, 2)})` : `(${fmt(a, 2)}, ${fmt(b, 2)})`;
  return (
    <Viz label="preimages of open sets">
      <Controls>
        <Choice label="function" options={(Object.keys(FUNS) as Fun[]).map((v) => ({ value: v, label: FUNS[v].label }))} value={name} onChange={setName} />
        <Choice label="topology of the source" options={[{ value: "usual", label: "from: usual line" }, { value: "lower", label: "from: lower limit" }]} value={from} onChange={setFrom} />
        <Choice label="topology of the target" options={[{ value: "usual", label: "to: usual line" }, { value: "lower", label: "to: lower limit" }, { value: "rays", label: "to: rays (a, ∞)" }]} value={to} onChange={setTo} />
      </Controls>
      <Stage xmin={-2.4} xmax={2.4} ymin={-1.4} ymax={2.6} width={500} label="Graph of the function, the open set V on the vertical axis and its preimage on the horizontal axis" axes>
        {(s) => (
          <>
            <rect x={0} width={s.k * 4.8} y={s.y(to === "rays" ? 2.6 : b)} height={Math.max(0, ((to === "rays" ? 2.6 : b) - a) * s.k)} fill="var(--success)" fillOpacity={0.13} />
            {name === "step" || name === "jump" ? (
              <>
                <path d={curve(f, -2.4, name === "jump" ? 0 : -0.0001, s)} fill="none" stroke="currentColor" strokeWidth={2.2} />
                <path d={curve(f, name === "jump" ? 0.0001 : 0, 2.4, s)} fill="none" stroke="currentColor" strokeWidth={2.2} />
              </>
            ) : <path d={curve(f, -2.4, 2.4, s)} fill="none" stroke="currentColor" strokeWidth={2.2} />}
            {xs.filter(inP).map((x) => <rect key={x} x={s.x(x) - 1} y={s.y(0) - 4} width={2.2} height={8} fill="var(--link)" />)}
            {bad !== undefined ? <circle cx={s.x(bad)} cy={s.y(0)} r={7} fill="var(--error)" /> : null}
            <Handle p={{ x: 0, y: a }} s={s} name="a" onMove={(p) => setA(Math.min(p.y, b - 0.1))} constrain={(p) => ({ x: 0, y: p.y })} step={0.1} />
            {to === "rays" ? null : <Handle p={{ x: 0, y: b }} s={s} name="b" onMove={(p) => setB(Math.max(p.y, a + 0.1))} constrain={(p) => ({ x: 0, y: p.y })} step={0.1} />}
          </>
        )}
      </Stage>
      <Readout>V = {V}. The blue part of the horizontal axis is its preimage. {bad !== undefined ? `The point ${fmt(bad, 2)} belongs to it, but no basic neighbourhood of this point fits in. So the preimage is not open, and the function is not continuous for these topologies.` : "It is open for this V. The function is continuous if this is so for every V: move a and b."}</Readout>
    </Viz>
  );
}
