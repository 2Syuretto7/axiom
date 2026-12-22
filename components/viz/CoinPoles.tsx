"use client";

import { useMemo, useState } from "react";
import { c, Curve, Pair, sample } from "./complex";
import { Circ, Label, Seg, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
/** Poles of the generating function of three coins, and the numbers of ways to pay. */
export function CoinPoles() {
  const [k, setK] = useState([3, 8, 15]);
  const [n, setN] = useState(100);
  const N = 240;
  const ways = useMemo(() => { const w = [1, ...Array<number>(N).fill(0)]; for (const a of k) for (let m = a; m <= N; m++) w[m] += w[m - a]; return w; }, [k]);
  const lcm = k.reduce((a, b) => (a * b) / gcd(a, b), 1);
  const poles = Array.from({ length: lcm }, (_, j) => ({ t: (2 * Math.PI * j) / lcm, order: k.filter((a) => (j * a) % lcm === 0).length })).filter((p) => p.order > 0);
  const product = k[0] * k[1] * k[2];
  const common = k.reduce(gcd);
  const top = Math.max(...ways.slice(0, 121)) * 1.08;
  const set = (i: number) => (v: number) => setK(k.map((a, j) => (j === i ? v : a)));
  const never = ways.map((w, m) => (w ? -1 : m)).filter((m) => m >= 0);
  return (
    <Viz label="paying with three coins">
      <Controls>
        {k.map((a, i) => <Stepper key={i} label={`coin ${i + 1}`} value={a} min={1} max={20} onChange={set(i)} />)}
        <Stepper label="n" value={n} min={0} max={N} step={5} onChange={setN} />
      </Controls>
      <Pair names={["poles of the generating function", "C(n) for n up to 120"]}
        left={<Stage xmin={-1.3} xmax={1.3} ymin={-1.3} ymax={1.3} label="Poles on the unit circle">{(s) => (
          <>
            <Circ c={c(0)} r={1} s={s} width={1} />
            {poles.map((p) => <circle key={p.t} cx={s.x(Math.cos(p.t))} cy={s.y(Math.sin(p.t))} r={[0, 4, 8, 14][p.order]} fill="currentColor" className={["", "tone-a", "tone-b", "tone-c"][p.order]} />)}
          </>
        )}</Stage>}
        right={<Stage xmin={-6} xmax={126} ymin={-6} ymax={126} label="Numbers of ways to pay and the parabola">{(s) => (
          <>
            <Seg a={c(0)} b={c(124)} s={s} width={1} />
            <Seg a={c(0)} b={c(0, 124)} s={s} width={1} />
            {[40, 80, 120].map((m) => <Label key={m} p={c(m)} s={s} dy={16}>{m}</Label>)}
            <Curve pts={sample((m) => c(m, ((m * m) / (2 * product) / top) * 120), 0, Math.min(120, Math.sqrt(2 * product * top)), 80)} s={s} cls="tone-c" width={2} />
            {ways.slice(0, 121).map((w, m) => <circle key={m} cx={s.x(m)} cy={s.y((w / top) * 120)} r={2.4} fill="currentColor" className="tone-a" />)}
          </>
        )}</Stage>} />
      <Readout>Red: order 3, green: order 2, blue: order 1. C({n}) = {ways[n]}, and n²/{2 * product} = {fmt((n * n) / (2 * product), 1)}. {common > 1 ? `The coins have the common factor ${common}: there are ${common} poles of order 3, and only multiples of ${common} can be paid.` : never.length ? `The largest amount that cannot be paid is ${never[never.length - 1]}.` : "Every amount can be paid."}</Readout>
    </Viz>
  );
}
