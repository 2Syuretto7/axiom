"use client";

import { useState } from "react";
import { Poly, Seg, Stage, Trace } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

/** Finitely many boxes round a slice contain a tube, if the slice is compact. */
export function TubeLemma() {
  const [kind, setKind] = useState("compact");
  const [n, setN] = useState(4);
  const [w, setW] = useState(10);
  const compact = kind === "compact";
  const half = w / 40;
  const top = compact ? 1 : 3.2;
  const edge = (y: number) => (compact ? 0.22 + 0.5 * Math.abs(Math.sin(2.7 * y + 0.4)) : 1 / (1 + y * y));
  const ys = Array.from({ length: n }, (_, i) => (i * top) / n);
  const boxes = ys.map((y) => { const y2 = y + top / n; const m = Math.min(...Array.from({ length: 21 }, (_, j) => edge(Math.max(0, y - 0.02) + ((Math.min(top, y2 + 0.02) - Math.max(0, y - 0.02)) * j) / 20))); return { y, y2, m }; });
  const least = Math.min(...boxes.map((b) => b.m));
  const left = Array.from({ length: 101 }, (_, i) => ({ x: -edge((i * top) / 100), y: (i * top) / 100 }));
  const N = [...left, ...left.map((p) => ({ x: -p.x, y: p.y })).reverse()];
  const fits = compact ? half <= Math.min(...left.map((p) => -p.x)) : false;
  const hit = Math.sqrt(Math.max(0, 1 / half - 1));
  return (
    <Viz label="a tube round a slice">
      <Controls>
        <Choice label="Y" options={[{ value: "compact", label: "Y = [0, 1], compact" }, { value: "line", label: "Y = the line" }]} value={kind} onChange={setKind} />
        <Stepper label="boxes" value={n} min={1} max={16} onChange={setN} />
        <Stepper label="half width of the tube" value={w} min={1} max={30} onChange={setW} format={(v) => (v / 40).toFixed(3)} />
      </Controls>
      <Stage xmin={-1.15} xmax={1.15} ymin={-0.06 * top} ymax={1.06 * top} width={compact ? 520 : 380} label="An open set round a vertical slice, with boxes and a tube">
        {(s) => (
          <>
            <Poly pts={N} s={s} cls="tone-a" fill="currentColor" opacity={0.14} width={1} />
            {boxes.map((b, i) => <Trace key={i} pts={[{ x: -b.m, y: b.y }, { x: b.m, y: b.y }, { x: b.m, y: b.y2 }, { x: -b.m, y: b.y2 }, { x: -b.m, y: b.y }]} s={s} cls="tone-a" width={1.4} />)}
            <Poly pts={[{ x: -half, y: 0 }, { x: half, y: 0 }, { x: half, y: top }, { x: -half, y: top }]} s={s} cls="tone-c" fill="currentColor" opacity={0.22} width={1.5} />
            <Seg a={{ x: 0, y: 0 }} b={{ x: 0, y: top }} s={s} width={3} />
          </>
        )}
      </Stage>
      <Readout>{compact
        ? `The narrowest of the ${n} boxes has the half width ${least.toFixed(3)}. A tube of this width lies in all boxes, so in the open set. The red tube ${fits ? "lies in the open set." : "sticks out: make it narrower."}`
        : `The open set {|x| < 1/(1 + y²)} contains the slice. The red tube of half width ${half.toFixed(3)} leaves it at y = ${hit.toFixed(2)}${hit > top ? ", above the picture" : ""}. However narrow you make it, it leaves the set somewhere. Finitely many boxes never cover the whole slice.`}</Readout>
    </Viz>
  );
}
