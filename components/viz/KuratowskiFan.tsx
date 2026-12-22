"use client";

import { useMemo, useState } from "react";
import { Dot, type Pt, Seg, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

const LEVELS = [
  { v: 1 / 4, l: "1/4", rat: true }, { v: Math.SQRT2 / 4, l: "√2/4", rat: false }, { v: 1 / 2, l: "1/2", rat: true }, { v: Math.sqrt(3) / 3, l: "√3/3", rat: false }, { v: 3 / 4, l: "3/4", rat: true },
];
const cells = (n: number): [number, number][] => (n === 0 ? [[0, 1]] : cells(n - 1).flatMap(([a, b]) => [[a, a + (b - a) / 3], [b - (b - a) / 3, b]] as [number, number][]));
/** The fan over the Cantor set: which points of a horizontal line belong to it? */
export function KuratowskiFan() {
  const [i, setI] = useState(0);
  const [show, setShow] = useState("both");
  const iv = useMemo(() => cells(3), []);
  const E = iv.flatMap(([a, b]) => [a, b]);
  const P = iv.flatMap(([a, b]) => [a + (b - a) / 4, b - (b - a) / 4]);
  const lev = LEVELS[i];
  const on = (c: number, h: number): Pt => ({ x: c + (0.5 - c) * h, y: h });
  const used = lev.rat ? E : P;
  return (
    <Viz label="the fan of Knaster and Kuratowski">
      <Controls>
        <Choice label="segments shown" options={[{ value: "both", label: "all segments" }, { value: "E", label: "only over end points" }, { value: "P", label: "only over the other points" }]} value={show} onChange={setShow} />
        <Stepper label="height of the line" value={i} min={0} max={4} onChange={setI} format={(v) => LEVELS[v].l} />
      </Controls>
      <Stage xmin={-0.06} xmax={1.06} ymin={-0.06} ymax={1.1} width={520} label="Segments from the points of the Cantor set to the point p">
        {(s) => (
          <>
            {show !== "P" && E.map((c) => <Seg key={`e${c}`} a={on(c, 0)} b={on(c, 1)} s={s} cls="tone-a" width={0.9} dash="5 3" />)}
            {show !== "E" && P.map((c) => <Seg key={`p${c}`} a={on(c, 0)} b={on(c, 1)} s={s} cls="tone-c" width={0.9} dash="2 3" />)}
            <Seg a={{ x: -0.04, y: lev.v }} b={{ x: 1.04, y: lev.v }} s={s} width={1.2} />
            {used.map((c) => <circle key={c} className={lev.rat ? "tone-a" : "tone-c"} cx={s.x(on(c, lev.v).x)} cy={s.y(lev.v)} r={3.2} fill="currentColor" />)}
            <Dot p={{ x: 0.5, y: 1 }} s={s} name="p" />
          </>
        )}
      </Stage>
      <Readout>{`At the height ${lev.l}, ${lev.rat ? "a rational number, K contains the points on the segments over the end points E (blue)" : "an irrational number, K contains the points on the segments over the other points of C (red)"}. On each segment K has a dense set of points and a dense set of gaps. Yet all together hold on to p. (Only some of the segments are drawn.)`}</Readout>
    </Viz>
  );
}
