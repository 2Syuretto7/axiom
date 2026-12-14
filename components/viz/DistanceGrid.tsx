"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Dot, Handle, Label, Seg, Stage, dist, f, type Pt } from "./geo";

/** Two points on a grid: the distance comes from Pythagoras, and the point dividing them in a ratio from proportion. */
export function DistanceGrid() {
  const [A, setA] = useState<Pt>({ x: -4, y: -2 });
  const [B, setB] = useState<Pt>({ x: 4, y: 4 });
  const [m, setM] = useState(1);
  const [n, setN] = useState(1);
  const C: Pt = { x: B.x, y: A.y };
  const dx = B.x - A.x;
  const dy = B.y - A.y;
  const P: Pt = { x: (n * A.x + m * B.x) / (m + n), y: (n * A.y + m * B.y) / (m + n) };
  const d = dist(A, B);
  const grid = (p: Pt) => ({ x: Math.round(p.x), y: Math.round(p.y) });
  const sq = (v: number) => (v < 0 ? `(${f(v)})²` : `${f(v)}²`);
  return (
    <Viz>
      <Controls>
        <Stepper label="m" value={m} min={1} max={5} onChange={setM} />
        <Stepper label="n" value={n} min={1} max={5} onChange={setN} />
      </Controls>
      <Stage xmin={-7} xmax={7} ymin={-5} ymax={6} width={480} grid axes label={`A at (${A.x}, ${A.y}) and B at (${B.x}, ${B.y}); the distance AB is ${f(d)}, and the point dividing AB in the ratio ${m} to ${n} is (${f(P.x)}, ${f(P.y)}).`}>
        {(s) => (
          <>
            {dx !== 0 && dy !== 0 ? (
              <>
                <Seg a={A} b={C} s={s} cls="tone-b" width={2} dash="5 4" />
                <Seg a={C} b={B} s={s} cls="tone-c" width={2} dash="5 4" />
                <Label p={{ x: (A.x + C.x) / 2, y: A.y }} s={s} cls="tone-b" dy={dy > 0 ? 16 : -8}>
                  {f(Math.abs(dx))}
                </Label>
                <Label p={{ x: C.x, y: (C.y + B.y) / 2 }} s={s} cls="tone-c" dx={dx > 0 ? 14 : -14}>
                  {f(Math.abs(dy))}
                </Label>
              </>
            ) : null}
            <Seg a={A} b={B} s={s} cls="tone-a" width={2.5} />
            <Dot p={P} s={s} name="P" cls="tone-e" offset={{ x: -12, y: -8 }} />
            <Handle p={A} s={s} name="A" onMove={setA} constrain={grid} step={1} snap={1} labelOffset={{ x: -12, y: -8 }} />
            <Handle p={B} s={s} name="B" onMove={setB} constrain={grid} step={1} snap={1} />
          </>
        )}
      </Stage>
      <p className="mono-line">
        AB = √({sq(dx)} + {sq(dy)}) = √{f(dx * dx + dy * dy)} = <span className="hot">{f(d)}</span>
      </p>
      <p className="mono-line">
        P divides AB in the ratio {m} : {n}: P = ({f(P.x)}, {f(P.y)})
      </p>
      <Readout>
        Drag A and B to grid points. The distance is the hypotenuse of a right triangle with legs {f(Math.abs(dx))} and {f(Math.abs(dy))}. With m = n = 1, P is the midpoint.
      </Readout>
    </Viz>
  );
}
