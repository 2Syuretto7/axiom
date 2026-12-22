"use client";

import { useState } from "react";
import { Poly, sampled, Seg, Stage, Trace } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

const SEQ: Record<string, { label: string; f: (n: number) => (x: number) => number; pass: boolean[] }> = {
  linear: { label: "x/n", f: (n) => (x) => x / n, pass: [true, true, false] },
  travel: { label: "bump that travels", f: (n) => (x) => Math.max(0, 1 - 2 * Math.abs(x - n)), pass: [true, true, false] },
  narrow: { label: "bump that gets narrow", f: (n) => (x) => Math.max(0, 1 - Math.abs(n * x - 1)), pass: [true, false, false] },
};
const PTS = [0, 0.5, 1, 2, 3.5, 5];
const EPS = 0.25;
/** Three ways to test whether a function is near zero. */
export function ThreeTopologies() {
  const [q, setQ] = useState("linear");
  const [test, setTest] = useState("compact");
  const [n, setN] = useState(4);
  const [c, setC] = useState(3);
  const f = SEQ[q].f(n);
  const pts = sampled(f, 0, 12, 1200);
  const k = ["points", "compact", "all"].indexOf(test);
  const places = test === "points" ? PTS : test === "compact" ? pts.map((p) => p.x).filter((x) => x <= c) : pts.map((p) => p.x);
  const now = q === "narrow" && k > 0 ? false : k === 2 ? false : places.every((x) => f(x) < EPS);
  const always = SEQ[q].pass[k];
  const zone = test === "compact" ? c : 12;
  return (
    <Viz label="three ways to be near">
      <Controls>
        <Choice label="sequence" options={Object.keys(SEQ).map((v) => ({ value: v, label: SEQ[v].label }))} value={q} onChange={setQ} />
        <Choice label="test" options={[{ value: "points", label: "at finitely many points" }, { value: "compact", label: "on a compact interval" }, { value: "all", label: "everywhere" }]} value={test} onChange={setTest} />
        <Stepper label="n" value={n} min={1} max={40} onChange={setN} />
        {test === "compact" && <Stepper label="interval from 0 to" value={c} min={1} max={11} onChange={setC} />}
      </Controls>
      <Stage xmin={-0.4} xmax={12} ymin={-0.5} ymax={1.6} width={600} label="A function of the sequence and the region of the test">
        {(s) => (
          <>
            <Seg a={{ x: 0, y: 0 }} b={{ x: 12, y: 0 }} s={s} width={1.2} />
            {test === "points" ? PTS.map((x) => <Seg key={x} a={{ x, y: -EPS }} b={{ x, y: EPS }} s={s} cls="tone-a" width={5} />) : <Poly pts={[{ x: 0, y: -EPS }, { x: zone, y: -EPS }, { x: zone, y: EPS }, { x: 0, y: EPS }]} s={s} cls="tone-a" fill="currentColor" opacity={0.25} width={0} />}
            <Trace pts={pts.filter((p) => p.y <= 1.7)} s={s} cls="tone-c" width={2.4} />
          </>
        )}
      </Stage>
      <Readout>{`For n = ${n} the function ${now ? "passes" : "does not pass"} the test with ε = ${EPS}. ${always ? "For all large n the test is passed, wherever the points or the interval are chosen." : "However large n is, the test is not passed."}`}</Readout>
    </Viz>
  );
}
