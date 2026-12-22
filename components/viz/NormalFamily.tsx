"use client";

import { useState } from "react";
import { abs, by, type C, c, conj, Curve, exp, ipow, minus, over, Pair, plus, polar, sample, sin, times } from "./complex";
import { Circ, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

const FAMILIES = { pow: "zⁿ", sine: "sin nz", scale: "nz", shrink: "sin (z/n)", moves: "motions of the disc", root: "eⁿᶻ" };
type Family = keyof typeof FAMILIES;
const value = (k: Family, n: number, z: C): C => {
  if (k === "pow") return ipow(z, n);
  if (k === "sine") return sin(by(z, n));
  if (k === "scale") return by(z, n);
  if (k === "shrink") return sin(by(z, 1 / n));
  if (k === "root") return exp(by(z, n));
  const a = polar(1 - 1 / (n + 1), n);
  return over(minus(a, z), minus(c(1), times(conj(a), z)));
};
/** The members f_n of a family on a disc |z| ≤ r, with the largest value and the largest stretching. */
export function NormalFamily() {
  const [k, setK] = useState<Family>("pow");
  const [n, setN] = useState(3);
  const [r, setR] = useState(0.6);
  const f = (z: C) => value(k, n, z);
  const slope = (z: C) => abs(minus(f(plus(z, c(1e-4))), f(minus(z, c(1e-4))))) / 2e-4;
  const rim = sample((t) => polar(r, t), 0, 2 * Math.PI, 300);
  const top = Math.max(...rim.map((z) => abs(f(z))));
  const steep = Math.max(...rim.map(slope), slope(c(0)));
  const normal = k === "pow" || k === "shrink" || k === "moves";
  const bound = 1 / (1 - r * r);
  const net = [0.25, 0.5, 0.75, 1].map((q) => sample((t) => polar(q * r, t), 0, 2 * Math.PI, 400));
  const rays = Array.from({ length: 12 }, (_, j) => sample((q) => polar(q * r, (j * Math.PI) / 6), 0, 1, 120));
  const real = sample((x) => c(x), -r, r, 300);
  const why = k === "pow" ? "All |fₙ| ≤ 1 in the unit disc, and the functions tend to 0." : k === "moves" ? "All |fₙ| ≤ 1. The members keep turning, but subsequences converge." : k === "shrink" ? "The family is bounded on every disc and tends to 0." : k === "sine" ? "On the red diameter all values stay in [−1, 1], but off the axis they explode." : k === "scale" ? "At 0 all values are 0, everywhere else they go to infinity." : "To the left of 0 the values tend to 0, to the right they explode.";
  return (
    <Viz label="a family of functions on a disc">
      <Controls>
        <Choice label="fₙ(z)" options={(Object.keys(FAMILIES) as Family[]).map((v) => ({ value: v, label: FAMILIES[v] }))} value={k} onChange={setK} />
        <Stepper label="n" value={n} min={1} max={30} step={1} onChange={setN} />
        <Stepper label="radius r" value={r} min={0.1} max={0.9} step={0.1} onChange={setR} format={(x) => fmt(x, 1)} />
      </Controls>
      <Pair names={["|z| ≤ r", "the image under fₙ"]}
        left={<Stage xmin={-1.2} xmax={1.2} ymin={-1.2} ymax={1.2} label="A disc inside the unit disc" grid={false}>{(s) => <><Circ c={c(0)} r={1} s={s} width={1} />{net.map((p, j) => <Curve key={j} pts={p} s={s} cls="tone-a" width={j === 3 ? 2.5 : 1} />)}{rays.map((p, j) => <Curve key={`r${j}`} pts={p} s={s} cls="tone-a" width={1} />)}<Curve pts={real} s={s} cls="tone-c" width={2.5} /></>}</Stage>}
        right={<Stage xmin={-2.4} xmax={2.4} ymin={-2.4} ymax={2.4} label="The image of the disc" grid={false}>{(s) => <><Circ c={c(0)} r={1} s={s} width={1} />{net.map((p, j) => <Curve key={j} pts={p.map(f)} s={s} cls="tone-a" width={j === 3 ? 2.5 : 1} />)}{rays.map((p, j) => <Curve key={`r${j}`} pts={p.map(f)} s={s} cls="tone-a" width={1} />)}<Curve pts={real.map(f)} s={s} cls="tone-c" width={2.5} /></>}</Stage>} />
      <Readout>
        On |z| ≤ {fmt(r, 1)}: greatest |fₙ| = {top > 1e4 ? top.toExponential(1) : fmt(top, 3)}, greatest stretching |fₙ′| = {steep > 1e4 ? steep.toExponential(1) : fmt(steep, 3)}{k === "pow" || k === "moves" ? `, never more than 1/(1 − r²) = ${fmt(bound, 3)}, for every n` : ""}. {why} {normal ? "Normal." : "Not normal."}
      </Readout>
    </Viz>
  );
}
