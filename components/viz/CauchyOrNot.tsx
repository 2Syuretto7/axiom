"use client";

import { useState } from "react";
import { Circ, type Pt, Seg, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

const SEQ: Record<string, { label: string; f: (n: number) => number }> = {
  zero: { label: "1/n (n ≥ 2)", f: (n) => 1 / (n + 1) },
  mid: { label: "tends to 1/2", f: (n) => 0.5 + (0.45 * (n % 2 ? 1 : -1)) / n },
  jump: { label: "1/n and 1 − 1/n in turn", f: (n) => (n % 2 ? 1 / (n + 2) : 1 - 1 / (n + 2)) },
};
const HOW: Record<string, { label: string; g: (x: number) => Pt; verdict: Record<string, string> }> = {
  usual: { label: "usual", g: (x) => ({ x: -3 + 6 * x, y: 0 }), verdict: { zero: "a Cauchy sequence, but without a limit in (0, 1)", mid: "a Cauchy sequence, and it converges", jump: "no Cauchy sequence" } },
  real: { label: "carried over from the line", g: (x) => ({ x: 0.62 * Math.log(x / (1 - x)), y: 0 }), verdict: { zero: "no Cauchy sequence: the points run away", mid: "a Cauchy sequence, and it converges", jump: "no Cauchy sequence" } },
  circle: { label: "carried over from the circle without a point", g: (x) => ({ x: Math.sin(2 * Math.PI * x), y: -Math.cos(2 * Math.PI * x) }), verdict: { zero: "a Cauchy sequence, but without a limit in (0, 1)", mid: "a Cauchy sequence, and it converges", jump: "a Cauchy sequence, but without a limit in (0, 1)" } },
};
/** One topology on (0, 1), three uniformities: which sequences are Cauchy? */
export function CauchyOrNot() {
  const [q, setQ] = useState("zero");
  const [how, setHow] = useState("usual");
  const [n0, setN0] = useState(3);
  const H = HOW[how];
  const N = 60;
  const xs = Array.from({ length: N }, (_, i) => SEQ[q].f(i + 1));
  const im = xs.map(H.g);
  const tail = im.slice(n0 - 1);
  let diam = 0;
  tail.forEach((a, i) => tail.slice(i + 1).forEach((b) => { diam = Math.max(diam, Math.hypot(a.x - b.x, a.y - b.y)); }));
  const show = how === "circle" ? 1 : 0;
  return (
    <Viz label="Cauchy or not?">
      <Controls>
        <Choice label="sequence" options={Object.keys(SEQ).map((v) => ({ value: v, label: SEQ[v].label }))} value={q} onChange={setQ} />
        <Choice label="uniformity of (0, 1)" options={Object.keys(HOW).map((v) => ({ value: v, label: HOW[v].label }))} value={how} onChange={setHow} />
        <Stepper label="tail from n =" value={n0} min={1} max={40} onChange={setN0} />
      </Controls>
      <Stage xmin={-3.4} xmax={3.4} ymin={show ? -1.4 : -0.9} ymax={2.2} width={620} label="The sequence in the interval, and as the uniformity sees it">
        {(s) => (
          <>
            <Seg a={{ x: -3, y: 1.7 }} b={{ x: 3, y: 1.7 }} s={s} width={1.5} />
            {[-3, 3].map((x) => <circle key={x} cx={s.x(x)} cy={s.y(1.7)} r={5} fill="var(--canvas)" stroke="currentColor" strokeWidth={2} />)}
            {xs.map((x, i) => <circle key={i} className={i + 1 >= n0 ? "tone-c" : ""} cx={s.x(-3 + 6 * x)} cy={s.y(1.7)} r={3.4} fill="currentColor" />)}
            {how === "circle" ? <Circ c={{ x: 0, y: 0 }} r={1} s={s} width={1.5} /> : <Seg a={{ x: how === "real" ? -3.4 : -3, y: 0 }} b={{ x: how === "real" ? 3.4 : 3, y: 0 }} s={s} width={1.5} />}
            {(how === "circle" ? [{ x: 0, y: -1 }] : how === "usual" ? [{ x: -3, y: 0 }, { x: 3, y: 0 }] : []).map((p) => <circle key={p.x} cx={s.x(p.x)} cy={s.y(p.y)} r={5} fill="var(--canvas)" stroke="currentColor" strokeWidth={2} />)}
            {im.map((p, i) => <circle key={i} className={i + 1 >= n0 ? "tone-c" : ""} cx={s.x(p.x)} cy={s.y(p.y)} r={3.4} fill="currentColor" />)}
          </>
        )}
      </Stage>
      <Readout>{`Above: the points in (0, 1). Below: as this uniformity measures them. The red tail (up to n = ${N}) has the width ${diam.toFixed(2)} below. The sequence is ${H.verdict[q]}.`}</Readout>
    </Viz>
  );
}
