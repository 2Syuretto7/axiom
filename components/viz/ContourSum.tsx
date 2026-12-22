"use client";

import { useState } from "react";
import { abs, Arrow, by, type C, c, conj, Curve, integral, inv, minus, Pair, plus, polar, sample, show, times } from "./complex";
import { Handle, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

const FN: Record<string, { f: (z: C) => C; label: string }> = {
  a: { f: (z) => z, label: "z" },
  b: { f: conj, label: "conjugate of z" },
  d: { f: inv, label: "1/z" },
  e: { f: (z) => times(z, z), label: "z²" },
};

/** A Riemann sum along a curve as a chain of arrows: each step of the curve, turned and stretched by the value of f. */
export function ContourSum({ curve: shape = "arc" }: Record<string, string>) {
  const round = shape === "circle";
  const [k, setK] = useState(round ? "d" : "a");
  const [n, setN] = useState(round ? 12 : 6);
  const [p, setP] = useState<C>(round ? c(0.3, 0.2) : c(-1, -0.5));
  const [q, setQ] = useState<C>(c(1.5, 1));
  const [bend, setBend] = useState(4);
  const path = (t: number): C => {
    if (round) return plus(p, polar(1, 2 * Math.PI * t));
    const d = minus(q, p);
    return plus(plus(p, by(d, t)), times(d, c(0, (-bend / 5) * Math.sin(Math.PI * t))));
  };
  const { f } = FN[k];
  const z = sample(path, 0, 1, n);
  const chain = [c(0)];
  for (let j = 1; j <= n; j++) chain.push(plus(chain[j - 1], times(f(path((j - 0.5) / n)), minus(z[j], z[j - 1]))));
  const exact = integral(f, sample(path, 0, 1, 3000));
  const hit = round && k === "d" && Math.abs(abs(p) - 1) < 0.02;
  return (
    <Viz label="an integral is a chain of arrows">
      <Controls>
        <Choice label="f(z) =" options={Object.entries(FN).map(([value, o]) => ({ value, label: o.label }))} value={k} onChange={setK} />
        <Stepper label="steps" value={n} min={2} max={60} onChange={setN} />
        {round ? null : <Stepper label="bend" value={bend} min={-8} max={8} onChange={setBend} format={(v) => String(v).replace("-", "−")} />}
      </Controls>
      <Pair
        names={["the curve, in small steps", "each step times f, put end to end"]}
        left={
          <Stage xmin={-2.6} xmax={2.6} ymin={-2.6} ymax={2.6} grid axes label="The curve of integration">
            {(s) => (
              <>
                <Curve pts={sample(path, 0, 1)} s={s} width={1} />
                {z.slice(1).map((w, j) => <Arrow key={j} a={z[j]} b={w} s={s} cls="tone-a" />)}
                <Handle p={p} s={s} name={round ? "centre" : "a"} onMove={setP} />
                {round ? null : <Handle p={q} s={s} name="b" onMove={setQ} />}
              </>
            )}
          </Stage>
        }
        right={
          <Stage xmin={-3.4} xmax={3.4} ymin={-0.2 - (round ? 0.6 : 3.2)} ymax={round ? 6.8 : 3.4} grid axes label="The chain of products">
            {(s) => (
              <>
                {chain.slice(1).map((w, j) => <Arrow key={j} a={chain[j]} b={w} s={s} cls="tone-b" />)}
                <Arrow a={c(0)} b={chain[n]} s={s} cls="tone-c" width={3} opacity={0.6} />
              </>
            )}
          </Stage>
        }
      />
      <Readout>
        Sum of {n} arrows: {show(chain[n], 3)}. {hit ? "The circle runs through 0, where 1/z is not defined." : `The integral: ${show(exact, 3)}.`} {round ? (k === "d" ? "Move the circle: only one thing matters, whether 0 is inside." : k === "b" ? "The value is 2i times the area, wherever the circle is." : "The chain closes, wherever the circle is.") : k === "a" || k === "e" ? "Bend the curve: the end of the chain does not move." : k === "b" ? "Bend the curve: here the value depends on the way." : "Bend the curve: the value changes only when the curve jumps over 0."}
      </Readout>
    </Viz>
  );
}
