"use client";

import { useState } from "react";
import { Handle, Poly, type Pt, sampled, Seg, Stage, Trace } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

const f0 = (x: number) => 2 + 0.9 * Math.sin(1.1 * x) + 0.25 * Math.sin(2.7 * x);
/** The sets S(C, U): the graph over C has to stay in a box. */
export function CompactOpen() {
  const [c, setC] = useState([1, 2.4]);
  const [u, setU] = useState([1.9, 3.5]);
  const [mode, setMode] = useState("one");
  const [k, setK] = useState(6);
  const [w, setW] = useState(2);
  const g = (x: number) => f0(x) + 0.08 * w * Math.sin(5 * x);
  const box = (a: number, b: number, d: number, e: number) => [{ x: a, y: d }, { x: b, y: d }, { x: b, y: e }, { x: a, y: e }];
  const [c0, c1] = [Math.min(...c), Math.max(...c)];
  const [u0, u1] = [Math.min(...u), Math.max(...u)];
  const boxes = mode === "one" ? [[c0, c1, u0, u1]] : Array.from({ length: k }, (_, i) => {
    const [a, b] = [(6 * i) / k, (6 * (i + 1)) / k];
    const y = sampled(f0, a, b, 60).map((p) => p.y);
    return [a, b, Math.min(...y) - 0.2, Math.max(...y) + 0.2];
  });
  const h = mode === "one" ? f0 : g;
  const good = boxes.map(([a, b, d, e]) => sampled(h, a, b, 120).every((p) => p.y > d && p.y < e));
  const all = good.every(Boolean);
  const onX = (p: Pt): Pt => ({ x: Math.min(6, Math.max(0, p.x)), y: 0 });
  const onY = (p: Pt): Pt => ({ x: 0, y: Math.min(3.9, Math.max(0.1, p.y)) });
  return (
    <Viz label="sets S(C, U) of functions">
      <Controls>
        <Choice label="boxes" options={[{ value: "one", label: "one box" }, { value: "many", label: "a tube of boxes" }]} value={mode} onChange={setMode} />
        {mode === "many" && <Stepper label="boxes" value={k} min={1} max={24} onChange={setK} />}
        {mode === "many" && <Stepper label="deviation of g" value={w} min={0} max={8} onChange={setW} />}
      </Controls>
      <Stage xmin={-0.5} xmax={6.3} ymin={-0.5} ymax={4.1} width={560} label="A graph and boxes" axes>
        {(s) => (
          <>
            {boxes.map(([a, b, d, e], i) => <Poly key={i} pts={box(a, b, d, e)} s={s} cls={good[i] ? "tone-a" : "tone-c"} fill="currentColor" opacity={0.2} width={1.5} />)}
            {mode === "one" && <Seg a={{ x: c0, y: 0 }} b={{ x: c1, y: 0 }} s={s} cls="tone-a" width={5} />}
            {mode === "one" && <Seg a={{ x: 0, y: u0 }} b={{ x: 0, y: u1 }} s={s} cls="tone-a" width={5} />}
            <Trace pts={sampled(f0, 0, 6, 300)} s={s} width={2.4} />
            {mode === "many" && <Trace pts={sampled(g, 0, 6, 500)} s={s} cls="tone-c" width={2} />}
            {mode === "one" && c.map((x, i) => <Handle key={`c${i}`} p={{ x, y: 0 }} s={s} name={i ? "" : "C"} onMove={(p) => setC(c.map((o, j) => (j === i ? onX(p).x : o)))} constrain={onX} />)}
            {mode === "one" && u.map((y, i) => <Handle key={`u${i}`} p={{ x: 0, y }} s={s} name={i ? "U" : ""} onMove={(p) => setU(u.map((o, j) => (j === i ? onY(p).y : o)))} constrain={onY} />)}
          </>
        )}
      </Stage>
      <Readout>{mode === "one" ? (all ? "f maps C into U: f lies in S(C, U)." : "Over C the graph leaves the box: f does not lie in S(C, U).") : `Black: f. Red: g. ${all ? "g runs inside all boxes, so it lies in the neighbourhood of f that they describe." : `g leaves ${good.filter((x) => !x).length} of the ${k} boxes.`} With more boxes the tube hugs f more closely.`}</Readout>
    </Viz>
  );
}
