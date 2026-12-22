"use client";

import { useState } from "react";
import { Dot, Seg, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
/** In the Michael line times the irrationals the diagonal and the rational lines cannot be separated. */
export function MichaelLine() {
  const [n, setN] = useState(4);
  const [w, setW] = useState(5);
  const [q0, setQ] = useState("1/2");
  const lines = Array.from({ length: 8 }, (_, i) => i + 1).flatMap((b) => Array.from({ length: b + 1 }, (_, a) => ({ a, b }))).filter(({ a, b }) => gcd(a, b) === 1);
  const [a, b] = q0.split("/").map(Number);
  const q = a / b;
  const half = 1 / n;
  const width = (d: number) => w / 100 / (d * d);
  const xs = Array.from({ length: 90 }, (_, i) => (i + 0.5 * Math.SQRT2) / 90);
  const y = Math.min(0.995, q + half / 2.6);
  const e = width(b);
  return (
    <Viz label="two closed sets that cannot be separated">
      <Controls>
        <Stepper label="n: vertical segments of half length 1/n" value={n} min={2} max={16} onChange={setN} />
        <Stepper label="width of the strips" value={w} min={1} max={10} onChange={setW} />
        <Choice label="look at the rational number" options={["1/2", "1/3", "2/5"].map((v) => ({ value: v, label: v }))} value={q0} onChange={setQ} />
      </Controls>
      <Stage xmin={-0.05} xmax={1.05} ymin={-0.05} ymax={1.05} width={520} label="Strips round rational lines and vertical segments on the diagonal">
        {(s) => (
          <>
            {lines.map(({ a: c, b: d }) => <rect key={`${c}/${d}`} className="tone-c" x={s.x(c / d - width(d))} y={s.y(1)} width={2 * width(d) * s.k} height={s.k} fill="currentColor" fillOpacity={0.22} />)}
            {xs.map((x) => <Seg key={x} a={{ x, y: Math.max(0, x - half) }} b={{ x, y: Math.min(1, x + half) }} s={s} cls="tone-a" width={0.9} />)}
            <Seg a={{ x: 0, y: 0 }} b={{ x: 1, y: 1 }} s={s} width={2} />
            <Seg a={{ x: q, y: 0 }} b={{ x: q, y: 1 }} s={s} cls="tone-c" width={2.5} />
            <rect x={s.x(q - e)} y={s.y(y + 0.02)} width={2 * e * s.k} height={0.04 * s.k} fill="none" stroke="var(--error)" strokeWidth={2.5} />
            <Dot p={{ x: q, y }} s={s} />
          </>
        )}
      </Stage>
      <Readout>{`Blue: neighbourhoods {x} × (x − 1/${n}, x + 1/${n}) of points of the diagonal, for irrational x. Red: strips round the rational lines. The black point on the line over ${q0} has a height that differs from ${q0} by less than 1/${n}. Its neighbourhood (small red box) contains points x near ${q0}, and their blue segments run through it. Shorter segments for some x do not help: by Baire's theorem, for some n such x are dense near a rational number.`}</Readout>
    </Viz>
  );
}
