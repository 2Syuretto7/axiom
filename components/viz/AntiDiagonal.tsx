"use client";

import { useState } from "react";
import { Handle, type Pt, Seg, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

/** A half-open box with its corner on the antidiagonal contains only one point of it. */
export function AntiDiagonal() {
  const [x, setX] = useState(-0.4);
  const [r, setR] = useState(12);
  const [top, setTop] = useState("half");
  const size = r / 10;
  const half = top === "half";
  const lo = half ? 0 : size;
  const box = [{ x: x - lo, y: -x - lo }, { x: x + size, y: -x - lo }, { x: x + size, y: -x + size }, { x: x - lo, y: -x + size }];
  const snap = (p: Pt): Pt => { const t = Math.max(-1.8, Math.min(1.8, (p.x - p.y) / 2)); return { x: t, y: -t }; };
  return (
    <Viz label="the antidiagonal of the Sorgenfrey plane">
      <Controls>
        <Choice label="topology" options={[{ value: "half", label: "half-open boxes" }, { value: "usual", label: "usual open boxes" }]} value={top} onChange={setTop} />
        <Stepper label="side" value={r} min={2} max={16} onChange={setR} format={(v) => (v / 10).toFixed(1)} />
      </Controls>
      <Stage xmin={-2.3} xmax={2.3} ymin={-2.3} ymax={2.3} width={420} axes grid label="The antidiagonal and a box">
        {(s) => (
          <>
            <Seg a={{ x: -2.2, y: 2.2 }} b={{ x: 2.2, y: -2.2 }} s={s} cls="tone-c" width={3} />
            <polygon className="tone-a" points={box.map((p) => `${s.x(p.x)},${s.y(p.y)}`).join(" ")} fill="currentColor" fillOpacity={0.2} stroke="none" />
            {box.map((p, i) => <Seg key={i} a={p} b={box[(i + 1) % 4]} s={s} cls="tone-a" width={2} dash={half && (i === 0 || i === 3) ? undefined : "5 4"} />)}
            {!half && <Seg a={{ x: x - size, y: -x + size }} b={{ x: x + size, y: -x - size }} s={s} cls="tone-a" width={5} />}
            <Handle p={{ x, y: -x }} s={s} name="p" onMove={(p) => setX(snap(p).x)} constrain={snap} />
          </>
        )}
      </Stage>
      <Readout>{half
        ? "The box contains its left and lower sides. It meets L only in its corner. So each point of L is open in L: an uncountable discrete subspace of a separable space."
        : "An open box round a point of L contains a whole piece of L, however small it is."}</Readout>
    </Viz>
  );
}
