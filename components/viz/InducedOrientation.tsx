"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { Arrow } from "./VectorSum";

type Key = "disc" | "annulus";
const deg = Math.PI / 180;

/** Munkres section 34 and Spivak chapter 5: for a naturally oriented region M in R², the induced orientation of ∂M is given by the unit tangent T such that (n, T) is right-handed, n the outward unit normal. Walking along T the region lies on the left: the outer circle of an annulus is traversed anticlockwise and the inner circle clockwise. */
export function InducedOrientation() {
  const [key, setKey] = useState<Key>("annulus");
  const [ring, setRing] = useState(1);
  const [ang, setAng] = useState(45);
  const inner = key === "annulus" && ring === 0;
  const r = inner ? 0.8 : 1.8;
  const a = ang * deg;
  const p = [r * Math.cos(a), r * Math.sin(a)];
  const radial = [Math.cos(a), Math.sin(a)];
  const n = inner ? [-radial[0], -radial[1]] : radial;
  const T = [-n[1], n[0]];
  const circle = (rr: number) => Array.from({ length: 121 }, (_, j) => [rr * Math.cos((j * 2 * Math.PI) / 120), rr * Math.sin((j * 2 * Math.PI) / 120)]);
  return (
    <Viz label="The induced orientation of a boundary">
      <Controls>
        <Choice<Key> label="Region" value={key} onChange={setKey} options={[{ value: "disc", label: "disc of radius 1.8" }, { value: "annulus", label: "annulus 0.8 ≤ r ≤ 1.8" }]} />
        {key === "annulus" ? <Stepper label="boundary circle" value={ring} min={0} max={1} step={1} onChange={setRing} format={(v) => (v ? "outer" : "inner")} /> : null}
        <Stepper label="position on the circle" value={ang} min={0} max={345} step={15} onChange={setAng} format={(v) => `${v}°`} />
      </Controls>
      <Plot xmin={-2.4} xmax={2.4} ymin={-2.4} ymax={2.4} width={420} height={420} label={`The ${key === "disc" ? "disc" : "annulus"}, with the outward normal n and the induced tangent T at a point of its ${inner ? "inner" : "outer"} boundary circle.`}>
        {(s) => (
          <>
            <path d={circle(1.8).map((q, j) => `${j ? "L" : "M"}${s.x(q[0])},${s.y(q[1])}`).join("") + (key === "annulus" ? circle(0.8).map((q, j) => `${j ? "L" : "M"}${s.x(q[0])},${s.y(q[1])}`).join("") : "")} fill="var(--success)" fillOpacity={0.15} fillRule="evenodd" stroke="currentColor" />
            <Arrow s={s} x0={p[0]} y0={p[1]} x1={p[0] + 0.6 * n[0]} y1={p[1] + 0.6 * n[1]} color="var(--error)" />
            <Arrow s={s} x0={p[0]} y0={p[1]} x1={p[0] + 0.6 * T[0]} y1={p[1] + 0.6 * T[1]} color="var(--link)" />
          </>
        )}
      </Plot>
      <Readout>
        {`At p = (${fmt(p[0], 2)}, ${fmt(p[1], 2)}): outward normal n = (${fmt(n[0], 2)}, ${fmt(n[1], 2)}) in red, induced tangent T = (${fmt(T[0], 2)}, ${fmt(T[1], 2)}) in blue, chosen so that det[n T] = 1. On this circle T points ${inner ? "clockwise" : "anticlockwise"}, and the region is on the left of a walker moving along T.`}
      </Readout>
    </Viz>
  );
}
