"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { Arrow } from "./VectorSum";

/** Axler 3.112 to 3.116, Halmos §15: the dual basis φ1, φ2 of a basis v1, v2 of R², drawn by level lines. φ1 = k is the line through k·v1 parallel to v2, so φ1 depends on v2 as well as v1; the two families of level lines form the coordinate grid of the basis. */
export function DualBasisGrid() {
  const [a1, setA1] = useState(2);
  const [b1, setB1] = useState(1);
  const [a2, setA2] = useState(1);
  const [b2, setB2] = useState(2);
  const [px, setPx] = useState(3);
  const [py, setPy] = useState(3);
  const det = a1 * b2 - a2 * b1;
  const R = 6;
  const ks = [-4, -3, -2, -1, 0, 1, 2, 3, 4];
  type Sc = { x: (t: number) => number; y: (t: number) => number };
  // The level line {k·base + t·dir : t ∈ R}, drawn as a long segment.
  function level(sc: Sc, base: number[], dir: number[], k: number, colour: string, key: string) {
    const len = Math.hypot(dir[0], dir[1]) || 1;
    const d = [(dir[0] / len) * 20, (dir[1] / len) * 20];
    const c = [k * base[0], k * base[1]];
    return <line key={key} x1={sc.x(c[0] - d[0])} y1={sc.y(c[1] - d[1])} x2={sc.x(c[0] + d[0])} y2={sc.y(c[1] + d[1])} stroke={colour} strokeWidth={k === 0 ? 2 : 1} opacity={k === 0 ? 0.8 : 0.45} />;
  }
  const v1 = [a1, b1];
  const v2 = [a2, b2];
  const phi1 = det === 0 ? [0, 0] : [b2 / det, -a2 / det];
  const phi2 = det === 0 ? [0, 0] : [-b1 / det, a1 / det];
  const c1 = phi1[0] * px + phi1[1] * py;
  const c2 = phi2[0] * px + phi2[1] * py;
  const form = (r: number[]) => `${fmt(r[0])}x ${r[1] < 0 ? "−" : "+"} ${fmt(Math.abs(r[1]))}y`;

  return (
    <Viz label="The dual basis as two families of level lines">
      <Controls>
        <Stepper label="v1 x" value={a1} min={-3} max={3} onChange={setA1} />
        <Stepper label="v1 y" value={b1} min={-3} max={3} onChange={setB1} />
        <Stepper label="v2 x" value={a2} min={-3} max={3} onChange={setA2} />
        <Stepper label="v2 y" value={b2} min={-3} max={3} onChange={setB2} />
      </Controls>
      <Controls>
        <Stepper label="u x" value={px} min={-5} max={5} onChange={setPx} />
        <Stepper label="u y" value={py} min={-5} max={5} onChange={setPy} />
      </Controls>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot xmin={-R} xmax={R} ymin={-R} ymax={R} width={380} height={380} label="level lines of the two dual functionals, the basis vectors and a test vector u">
          {(sc) => (
            <>
              {det !== 0 && ks.map((k) => level(sc, v1, v2, k, "var(--link)", `p1-${k}`))}
              {det !== 0 && ks.map((k) => level(sc, v2, v1, k, "var(--success)", `p2-${k}`))}
              <Arrow s={sc} x0={0} y0={0} x1={a1} y1={b1} color="var(--link)" width={3} />
              <Arrow s={sc} x0={0} y0={0} x1={a2} y1={b2} color="var(--success)" width={3} />
              <circle cx={sc.x(px)} cy={sc.y(py)} r={5} fill="var(--error)" />
            </>
          )}
        </Plot>
      </div>
      <Readout>
        {det === 0 ? (
          <>v1 and v2 are parallel, so they are not a basis of R² and there is no dual basis. Move one of them.</>
        ) : (
          <>
            The basis matrix has determinant {det}. Its inverse has rows φ1(x, y) = {form(phi1)} and φ2(x, y) = {form(phi2)}. The blue lines are φ1 = −4, …, 4: they run parallel to v2, because φ1(v2) = 0, and φ1 = 1 passes through the tip of v1. The green lines are the level lines of φ2, parallel to v1. The red point u = ({px}, {py}) has φ1(u) = {fmt(c1)} and φ2(u) = {fmt(c2)}, so u = {fmt(c1)}·v1 + {fmt(c2)}·v2. Change v2 alone and watch the blue lines turn: φ1 depends on the whole basis.
          </>
        )}
      </Readout>
    </Viz>
  );
}
