"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Mode = "circle" | "sin" | "tan" | "sec";
const A = 2;

/** Trigonometric substitution seen geometrically: the area under a circle as triangle plus sector, and the three reference triangles. */
export function TrigSubstitution() {
  const [mode, setMode] = useState<Mode>("circle");
  const [ti, setTi] = useState(6);
  const theta = (ti / 12) * (Math.PI / 2) * 0.98;
  const x = mode === "circle" || mode === "sin" ? A * Math.sin(theta) : mode === "tan" ? A * Math.tan(theta) : A / Math.cos(theta);
  const root = mode === "circle" || mode === "sin" ? Math.sqrt(A * A - x * x) : mode === "tan" ? Math.sqrt(A * A + x * x) : Math.sqrt(x * x - A * A);
  const tri = 0.5 * x * root;
  const sector = 0.5 * A * A * theta;
  const integral = tri + sector;
  const labels: Record<Exclude<Mode, "circle">, { sub: string; hyp: string; opp: string; adj: string; rad: string }> = {
    sin: { sub: "x = 2 sin θ", hyp: "2", opp: "x", adj: "√(4 − x²)", rad: "√(4 − x²) = 2 cos θ" },
    tan: { sub: "x = 2 tan θ", hyp: "√(4 + x²)", opp: "x", adj: "2", rad: "√(4 + x²) = 2 sec θ" },
    sec: { sub: "x = 2 sec θ", hyp: "x", opp: "√(x² − 4)", adj: "2", rad: "√(x² − 4) = 2 tan θ" },
  };
  return (
    <Viz label="trigonometric substitution">
      <Controls>
        <Choice label="Show" value={mode} onChange={setMode} options={[{ value: "circle", label: "area under y = √(4 − x²)" }, { value: "sin", label: "triangle for √(4 − x²)" }, { value: "tan", label: "triangle for √(4 + x²)" }, { value: "sec", label: "triangle for √(x² − 4)" }]} />
        <Stepper label="θ" value={ti} min={1} max={12} onChange={setTi} format={() => fmt(theta, 3)} />
      </Controls>
      {mode === "circle" ? (
        <>
          <p className="mono-line">
            x = 2 sin θ = {fmt(x, 4)} · <span style={{ color: "var(--error)" }}>triangle ½x√(4 − x²) = {fmt(tri, 4)}</span> + <span style={{ color: "var(--link)" }}>sector 2θ = {fmt(sector, 4)}</span> = <span className="hot">∫₀ˣ √(4 − t²) dt = {fmt(integral, 4)}</span>
          </p>
          <Plot xmin={-0.3} xmax={2.4} ymin={-0.2} ymax={2.3} width={360} height={320} label={`The region under the quarter circle of radius 2 from 0 to ${fmt(x, 3)}, split into a triangle and a sector.`}>
            {(s) => {
              const arc: string[] = [`${s.x(0)},${s.y(0)}`];
              for (let i = 0; i <= 60; i++) { const p = Math.PI / 2 - ((Math.PI / 2 - (Math.PI / 2 - theta)) * i) / 60; arc.push(`${s.x(A * Math.cos(p))},${s.y(A * Math.sin(p))}`); }
              return (
                <>
                  <polygon points={arc.join(" ")} fill="var(--link)" opacity={0.35} />
                  <polygon points={`${s.x(0)},${s.y(0)} ${s.x(x)},${s.y(0)} ${s.x(x)},${s.y(root)}`} fill="var(--error)" opacity={0.35} />
                  <path d={curve((t) => Math.sqrt(Math.max(0, A * A - t * t)), 0, A, s, 300)} fill="none" stroke="currentColor" strokeWidth={2} />
                  <line x1={s.x(0)} y1={s.y(0)} x2={s.x(x)} y2={s.y(root)} stroke="currentColor" strokeDasharray="4 3" />
                  <text x={s.x(0) + 8} y={s.y(0.55)} fontSize={12} fill="currentColor">θ</text>
                </>
              );
            }}
          </Plot>
          <Readout>
            {`The angle θ is measured from the vertical axis, so the point on the circle is (2 sin θ, 2 cos θ). The area under the curve from 0 to x splits into a sector of angle θ (area ½·2²·θ = 2θ) and a right triangle with legs x and √(4 − x²). With θ = arcsin(x/2), this is exactly the answer the substitution x = 2 sin θ produces: ∫ √(4 − x²) dx = ½x√(4 − x²) + 2 arcsin(x/2) + C.`}
          </Readout>
        </>
      ) : (
        <>
          <p className="mono-line">
            {labels[mode].sub} · x = {fmt(x, 4)} · <span className="hot">{labels[mode].rad} = {fmt(root, 4)}</span>
          </p>
          <Plot xmin={-0.4} xmax={Math.max(x, 2) * 1.25 + 0.4} ymin={-0.4} ymax={Math.max(x, root, 2) * 1.15} width={380} height={300} label={`The reference triangle for the substitution ${labels[mode].sub}, with θ = ${fmt(theta, 3)}.`}>
            {(s) => {
              const adj = mode === "sin" ? root : A;
              const opp = mode === "sec" ? root : x;
              return (
                <>
                  <polygon points={`${s.x(0)},${s.y(0)} ${s.x(adj)},${s.y(0)} ${s.x(adj)},${s.y(opp)}`} fill="var(--link)" opacity={0.2} stroke="currentColor" strokeWidth={2} />
                  <text x={s.x(adj / 2)} y={s.y(0) + 16} fontSize={12} textAnchor="middle" fill="currentColor">{labels[mode].adj}</text>
                  <text x={s.x(adj) + 6} y={s.y(opp / 2)} fontSize={12} fill="currentColor">{labels[mode].opp}</text>
                  <text x={s.x(adj / 2) - 10} y={s.y(opp / 2) - 8} fontSize={12} textAnchor="end" fill="var(--error)">{labels[mode].hyp}</text>
                  <text x={s.x(0) + 22} y={s.y(0) - 6} fontSize={12} fill="currentColor">θ</text>
                </>
              );
            }}
          </Plot>
          <Readout>
            {`Draw the right triangle that the substitution describes, with the angle θ at the left. Pythagoras gives the third side, which is the square root you wanted to remove. Read any other trigonometric function of θ off the triangle to convert the answer back to x.`}
          </Readout>
        </>
      )}
    </Viz>
  );
}
