"use client";

import { useState } from "react";
import { by, type C, c, Curve, levels, Paint, Pair, plus, times } from "./complex";
import { Dot, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { curve, fmt, Plot } from "./plot";

/** F(z) = −i(z³/3 + z), whose exponential gives Airy's integral. */
const F = (z: C): C => { const w = plus(by(times(z, times(z, z)), 1 / 3), z); return c(w.y, -w.x); };
const HYPERBOLA = Array.from({ length: 401 }, (_, j) => { const x = (j - 200) / 40; return c(x, Math.sqrt(1 + (x * x) / 3)); });
/** Ai(s) for real s from its two power series. */
function ai(s: number): number {
  let [a, b, f, g] = [1, s, 1, s];
  for (let k = 1; k < 90; k++) { a *= s ** 3 / ((3 * k - 1) * 3 * k); b *= s ** 3 / (3 * k * (3 * k + 1)); f += a; g += b; }
  return 0.355028053887817 * f - 0.258819403792807 * g;
}
/** The saddle at i: paths of integration for Airy's function, and the function itself. */
export function AiryPath() {
  const [h, setH] = useState(0);
  const [t, setT] = useState(3);
  const [best, setBest] = useState("line");
  const path = best === "best" ? HYPERBOLA : Array.from({ length: 401 }, (_, j) => c((j - 200) / 40, h));
  const size = (z: C) => Math.exp(-t * F(z).x);
  const top = Math.max(...path.map(size));
  const u = t ** (2 / 3);
  const height = (z: C) => -F(z).x;
  return (
    <Viz label="over the pass">
      <Controls>
        <Choice label="path" options={[{ value: "line", label: "horizontal line" }, { value: "best", label: "steepest descent" }]} value={best} onChange={setBest} />
        <Stepper label="height of the line" value={h} min={0} max={2} step={0.1} onChange={(v) => { setH(v); setBest("line"); }} format={(v) => fmt(v, 1)} />
        <Stepper label="t" value={t} min={1} max={8} onChange={setT} />
      </Controls>
      <Pair names={["the size of e^(−tF)", "Airy's function and the two formulas"]}
        left={<Stage xmin={-3} xmax={3} ymin={-0.6} ymax={2.9} label="Mountains and valleys of the integrand with a path">{(s) => (
          <>
            <Paint s={s} n={150} opacity={0.8} at={(z) => { const v = Math.tanh(height(z) * 0.8); return v > 0 ? [190, 60, 60, 210 * v] : [50, 80, 170, -210 * v]; }} />
            {levels(height, [-3, -2, -4 / 3, -2 / 3, 0, 1, 2], s).map((d, i) => <path key={i} d={d} fill="none" stroke="currentColor" strokeWidth={i === 3 ? 1.4 : 0.6} opacity={0.55} />)}
            <Curve pts={path} s={s} width={3.5} />
            <Dot p={c(0, 1)} s={s} name="i" />
          </>
        )}</Stage>}
        right={<Plot xmin={-9} xmax={4} ymin={-0.6} ymax={0.8} width={440} height={300} label="Airy function">{(s) => (
          <>
            <path d={curve((x) => Math.cos((2 / 3) * (-x) ** 1.5 - Math.PI / 4) / (Math.sqrt(Math.PI) * (-x) ** 0.25), -9, -0.15, s, 400)} fill="none" stroke="currentColor" strokeWidth={5} opacity={0.22} />
            <path d={curve((x) => Math.exp((-2 / 3) * x ** 1.5) / (2 * Math.sqrt(Math.PI) * x ** 0.25), 0.05, 4, s, 200)} fill="none" stroke="currentColor" strokeWidth={5} opacity={0.22} />
            <path d={curve(ai, -9, 4, s, 500)} fill="none" stroke="currentColor" strokeWidth={2} className="tone-a" />
          </>
        )}</Plot>} />
      <Readout>Largest value of |e^(−tF)| on the path: {fmt(top, 4)}. At the pass: e^(−2t/3) = {fmt(Math.exp((-2 * t) / 3), 4)}. The integral is the same for all these paths: {fmt((2 * Math.PI * ai(u)) / Math.sqrt(u), 4)}; it belongs to Ai({fmt(u, 2)}) = {fmt(ai(u), 5)}. {best === "best" ? "On this path nothing cancels." : h === 0 ? "On the axis the modulus is 1 everywhere, and nearly everything cancels." : ""}</Readout>
    </Viz>
  );
}
