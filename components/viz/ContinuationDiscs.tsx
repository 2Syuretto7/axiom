"use client";

import { useState } from "react";
import { abs, arg, c, Curve, inv, log, minus, plus, polar, show } from "./complex";
import { Dot, Handle, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

/** Analytic continuation of the logarithm and of 1/(1 − z) from disc to disc along a dragged chain of centres. */
export function ContinuationDiscs() {
  const [k, setK] = useState<"log" | "geo">("log");
  const [n, setN] = useState(4);
  const [way, setWay] = useState<"up" | "down">("up");
  const [r, setR] = useState(1.1);
  const hole = k === "log" ? c(0) : c(1);
  const turn = way === "up" ? 1 : -1;
  const start = k === "log" ? c(1.1) : c(0);
  const from = arg(minus(start, hole));
  const radius = k === "log" ? r : 1;
  const mid = (j: number) => plus(hole, polar(radius, from + turn * j * 0.62));
  const end = mid(n);
  const value = k === "log" ? c(Math.log(radius), turn * n * 0.62) : inv(minus(c(1), end));
  const plain = k === "log" ? log(end) : value;
  return (
    <Viz label="continue from disc to disc">
      <Controls>
        <Choice label="function" options={[{ value: "log", label: "log z" }, { value: "geo", label: "1 + z + z² + …" }]} value={k} onChange={setK} />
        <Choice label="direction" options={[{ value: "up", label: "counterclockwise" }, { value: "down", label: "clockwise" }]} value={way} onChange={setWay} />
        <Stepper label="steps" value={n} min={0} max={12} onChange={setN} />
      </Controls>
      <Stage xmin={-2.8} xmax={2.8} ymin={-2.3} ymax={2.3} label="A chain of discs of convergence round the singular point" axes>
        {(s) => (
          <>
            {Array.from({ length: n + 1 }, (_, j) => (
              <circle key={j} cx={s.x(mid(j).x)} cy={s.y(mid(j).y)} r={radius * s.k} fill="var(--link)" fillOpacity={j === n ? 0.22 : 0.07} stroke="currentColor" strokeWidth={j === n ? 2.2 : 0.8} className={j === n ? "tone-a" : ""} />
            ))}
            <Curve pts={Array.from({ length: n + 1 }, (_, j) => mid(j))} s={s} cls="tone-b" width={1.6} />
            {Array.from({ length: n + 1 }, (_, j) => <circle key={j} cx={s.x(mid(j).x)} cy={s.y(mid(j).y)} r={3.5} fill="var(--success)" />)}
            <Dot p={hole} s={s} name={k === "log" ? "0" : "1"} cls="tone-c" />
            {k === "log" ? <Handle p={mid(0)} s={s} name="z₀" onMove={(p) => setR(Math.min(1.35, Math.max(0.6, p.x)))} constrain={(p) => c(p.x)} /> : null}
          </>
        )}
      </Stage>
      <Readout>
        Every disc reaches exactly to the singular point {k === "log" ? "0" : "1"}. After {n} steps the centre is {show(end)} and the continued value is {show(value)}.{" "}
        {k === "geo" ? "Whatever the way round, you find the same function 1/(1 − z)." : abs(minus(value, plain)) > 0.1 ? `The principal value there would be ${show(plain)}: you have come back on another branch.` : "So far this agrees with the principal value. Go on, all the way round."}
      </Readout>
    </Viz>
  );
}
