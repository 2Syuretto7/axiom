"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { Arrow } from "./VectorSum";

/** Axler 3E (3.97 to 3.103), Halmos §21 and §22: the translates v + U of a line U in R² are parallel lines; adding two of them through any representatives gives the same line, so V/U is a vector space, of dimension 2 − 1 = 1. */
export function QuotientLines() {
  const [angle, setAngle] = useState(30);
  const [c1, setC1] = useState(2);
  const [c2, setC2] = useState(-1);
  const [s1, setS1] = useState(0);
  const [s2, setS2] = useState(0);
  const th = (angle * Math.PI) / 180;
  const d = [Math.cos(th), Math.sin(th)];
  const n = [-Math.sin(th), Math.cos(th)];
  // Coset k is the line {k·n + t·d}; its "label" k is the coordinate in V/U (via the functional x ↦ ⟨x, n⟩).
  const rep = (k: number, s: number) => [k * n[0] + (s / 2) * d[0], k * n[1] + (s / 2) * d[1]];
  const v = rep(c1, s1);
  const w = rep(c2, s2);
  const sum = [v[0] + w[0], v[1] + w[1]];
  const R = 5;
  type Sc = { x: (t: number) => number; y: (t: number) => number };
  function line(sc: Sc, k: number, colour: string, width: number, key: string) {
    return <line key={key} x1={sc.x(k * n[0] - 12 * d[0])} y1={sc.y(k * n[1] - 12 * d[1])} x2={sc.x(k * n[0] + 12 * d[0])} y2={sc.y(k * n[1] + 12 * d[1])} stroke={colour} strokeWidth={width} opacity={0.55} />;
  }

  return (
    <Viz label="Cosets of a line and their sum">
      <Controls>
        <Stepper label="U angle" value={angle} min={0} max={165} step={15} onChange={setAngle} format={(x) => `${x}°`} />
      </Controls>
      <Controls>
        <Stepper label="v + U" value={c1} min={-3} max={3} onChange={setC1} />
        <Stepper label="slide v" value={s1} min={-6} max={6} onChange={setS1} format={(x) => fmt(x / 2)} />
      </Controls>
      <Controls>
        <Stepper label="w + U" value={c2} min={-3} max={3} onChange={setC2} />
        <Stepper label="slide w" value={s2} min={-6} max={6} onChange={setS2} format={(x) => fmt(x / 2)} />
      </Controls>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot xmin={-R} xmax={R} ymin={-R} ymax={R} width={380} height={380} label="the line U, two of its translates, and the translate containing their sum">
          {(sc) => (
            <>
              {[-4, -3, -2, -1, 1, 2, 3, 4].map((k) => line(sc, k, "currentColor", 1, `g${k}`))}
              {line(sc, 0, "currentColor", 2.5, "U")}
              {line(sc, c1, "var(--link)", 2.5, "v")}
              {line(sc, c2, "var(--success)", 2.5, "w")}
              {line(sc, c1 + c2, "var(--error)", 2.5, "s")}
              <Arrow s={sc} x0={0} y0={0} x1={v[0]} y1={v[1]} color="var(--link)" />
              <Arrow s={sc} x0={0} y0={0} x1={w[0]} y1={w[1]} color="var(--success)" />
              <Arrow s={sc} x0={0} y0={0} x1={sum[0]} y1={sum[1]} color="var(--error)" />
            </>
          )}
        </Plot>
      </div>
      <Readout>
        The thick black line is U. The blue line is v + U and the green line is w + U; slide v and w along their lines to choose other representatives. Whatever you choose, v + w lands on the same red line, (v + w) + U, the translate numbered {c1} + {c2} = {c1 + c2}. So the sum of two translates does not depend on the representatives: V/U is a vector space, and labelling each translate by its number is an isomorphism V/U → R.
      </Readout>
    </Viz>
  );
}
