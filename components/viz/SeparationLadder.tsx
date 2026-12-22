"use client";

import { useState } from "react";
import { Circ, Dot, Seg, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

const RUNGS: Record<string, { label: string; a: string; c: string; ok: boolean; text: string }> = {
  plane: { label: "the plane", a: "a point", c: "a closed disc", ok: true, text: "The disc is closed and the point has a positive distance from it. Half of this distance is enough room for both." },
  rk: { label: "the line with K = {1/n} closed", a: "0", c: "K", ok: false, text: "A neighbourhood of 0 may leave out K, but not whole intervals round the 1/n. Each neighbourhood of K contains such intervals, arbitrarily near to 0. They always meet: the space is Hausdorff but not regular." },
  slot: { label: "the slotted plane", a: "the origin", c: "a line without the origin", ok: false, text: "A neighbourhood of the origin is a disc without finitely many slots. The line without the origin is closed. But a neighbourhood of a point of the slot is a small disc, which reaches over the slot." },
  moore: { label: "the Moore plane", a: "a point of the axis", c: "the rest of the axis", ok: true, text: "The tangent disc at the point and the smaller tangent discs at all other points of the axis: choose their radii so that they avoid the first disc. A point and a closed set can be separated here." },
};
/** Try to separate a point from a closed set in four spaces. */
export function SeparationLadder() {
  const [name, setName] = useState("rk");
  const [e, setE] = useState(6);
  const sp = RUNGS[name];
  const r = e / 10;
  const ks = Array.from({ length: 40 }, (_, i) => 1 / (i + 1));
  return (
    <Viz label="a point and a closed set">
      <Controls>
        <Choice label="space" options={Object.keys(RUNGS).map((v) => ({ value: v, label: RUNGS[v].label }))} value={name} onChange={setName} />
        <Stepper label="size of the neighbourhoods" value={e} min={1} max={10} onChange={setE} format={(v) => (v / 10).toFixed(1)} />
      </Controls>
      <Stage xmin={-1.5} xmax={1.5} ymin={name === "moore" ? -0.25 : -0.9} ymax={name === "moore" ? 1.35 : 0.9} width={560} label="Neighbourhoods of a point and of a closed set">
        {(s) => (
          <>
            {name === "plane" && (<>
              <Circ c={{ x: 0.7, y: 0 }} r={0.45 + 0.4 * r} s={s} cls="tone-c" dash="4 4" />
              <circle className="tone-c" cx={s.x(0.7)} cy={s.y(0)} r={0.45 * s.k} fill="currentColor" fillOpacity={0.35} />
              <circle className="tone-a" cx={s.x(-0.6)} cy={s.y(0)} r={0.4 * r * s.k} fill="currentColor" fillOpacity={0.2} stroke="currentColor" strokeDasharray="4 4" />
              <Dot p={{ x: -0.6, y: 0 }} s={s} />
            </>)}
            {name === "rk" && (<>
              <Seg a={{ x: -1.45, y: 0 }} b={{ x: 1.45, y: 0 }} s={s} width={1} />
              <Seg a={{ x: -r, y: 0.12 }} b={{ x: r, y: 0.12 }} s={s} cls="tone-a" width={7} />
              {ks.filter((k) => k < r).map((k) => <circle key={k} cx={s.x(k)} cy={s.y(0.12)} r={Math.min(3, k * k * 60)} fill="var(--canvas)" />)}
              {ks.map((k) => { const h = 0.12 * r * k * k + 0.002; return <Seg key={k} a={{ x: k - h, y: -0.12 }} b={{ x: k + h, y: -0.12 }} s={s} cls="tone-c" width={7} />; })}
              {ks.map((k) => <circle key={k} className="tone-c" cx={s.x(k)} cy={s.y(0)} r={Math.max(1, 4 * Math.sqrt(k))} fill="currentColor" />)}
              <Dot p={{ x: 0, y: 0 }} s={s} />
            </>)}
            {name === "slot" && (<>
              <circle className="tone-a" cx={s.x(0)} cy={s.y(0)} r={0.8 * r * s.k} fill="currentColor" fillOpacity={0.18} stroke="currentColor" strokeDasharray="4 4" />
              <Seg a={{ x: -1.4, y: -0.42 }} b={{ x: 1.4, y: 0.42 }} s={s} cls="tone-c" width={3} />
              {[-1, 1].flatMap((k) => [0.25, 0.5, 0.75, 1].map((t) => <circle key={k * t} className="tone-c" cx={s.x(1.2 * k * t)} cy={s.y(0.36 * k * t)} r={0.16 * r * s.k * t} fill="currentColor" fillOpacity={0.25} stroke="currentColor" strokeDasharray="3 3" />))}
              <Dot p={{ x: 0, y: 0 }} s={s} />
            </>)}
            {name === "moore" && (<>
              <Seg a={{ x: -1.45, y: 0 }} b={{ x: 1.45, y: 0 }} s={s} cls="tone-c" width={3} />
              <circle className="tone-a" cx={s.x(0)} cy={s.y(0.55 * r)} r={0.55 * r * s.k} fill="currentColor" fillOpacity={0.2} stroke="currentColor" />
              {[-1.3, -1.1, -0.9, -0.7, -0.5, -0.35, -0.22, -0.12, 0.12, 0.22, 0.35, 0.5, 0.7, 0.9, 1.1, 1.3].map((x) => { const q = Math.min(0.3, (0.8 * x * x) / (4 * 0.55 * r)); return <circle key={x} className="tone-c" cx={s.x(x)} cy={s.y(q)} r={q * s.k} fill="currentColor" fillOpacity={0.15} stroke="currentColor" />; })}
              <Dot p={{ x: 0, y: 0 }} s={s} />
            </>)}
          </>
        )}
      </Stage>
      <Readout>{`To be separated: ${sp.a} (blue) and ${sp.c} (red). ${sp.ok ? "Possible. " : "Impossible. "}${sp.text}`}</Readout>
    </Viz>
  );
}
