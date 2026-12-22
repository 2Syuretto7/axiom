"use client";

import { useState } from "react";
import { abs, by, type C, c, inv, minus, over, Paint, plus, polar, sample, times } from "./complex";
import { Circ, Handle, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

/** 1/(z − a) approximated on a disc by polynomials, or on a ring where a pole must stay in the hole. */
export function Runge() {
  const [a, setA] = useState<C>(c(1.5, 0.5));
  const [n, setN] = useState(6);
  const [where, setWhere] = useState<"disc" | "ring">("disc");
  const r = abs(a);
  const inside = where === "ring" && r < 0.5;
  const f = (z: C) => inv(minus(z, a));
  const P = (z: C): C => {
    if (inside) {
      const u = over(a, z);
      let t = inv(z);
      let s = c(0);
      for (let j = 0; j <= n; j++) {
        s = plus(s, t);
        t = times(t, u);
      }
      return s;
    }
    const u = over(z, a);
    let t = by(inv(a), -1);
    let s = c(0);
    for (let j = 0; j <= n; j++) {
      s = plus(s, t);
      t = times(t, u);
    }
    return s;
  };
  const err = Math.max(...sample((t) => polar(1, t), 0, 2 * Math.PI, 90).map((z) => abs(minus(f(z), P(z)))), ...(where === "ring" ? sample((t) => polar(0.5, t), 0, 2 * Math.PI, 90).map((z) => abs(minus(f(z), P(z)))) : [0]));
  const K = (z: C) => abs(z) <= 1 && (where === "disc" || abs(z) >= 0.5);
  return (
    <Viz label="approximating 1/(z − a) on K">
      <Controls>
        <Choice label="set K" options={[{ value: "disc", label: "K a disc" }, { value: "ring", label: "K a ring" }]} value={where} onChange={(v) => { setWhere(v); setA(v === "disc" ? c(1.5, 0.5) : c(0.15, 0.1)); }} />
        <Stepper label="degree" value={n} min={0} max={30} onChange={setN} />
      </Controls>
      <Stage xmin={-2.2} xmax={2.2} ymin={-1.7} ymax={1.7} label="The error of the approximation on K" axes>
        {(s) => (
          <>
            <Paint s={s} n={150} opacity={1} at={(z) => {
              if (!K(z)) return [255, 255, 255, 0];
              const e = Math.max(0, Math.min(1, 1 + Math.log10(abs(minus(f(z), P(z))) + 1e-12) / 4));
              return [90 + 150 * e, 170 - 80 * e, 120 - 30 * e, 210];
            }} />
            <Circ c={c(0)} r={1} s={s} width={2} />
            {where === "ring" ? <Circ c={c(0)} r={0.5} s={s} width={2} /> : null}
            <Handle p={a} s={s} name="a" onMove={setA} constrain={(p) => {
              const q = abs(p) || 0.01;
              if (where === "ring" && q < 0.75) return by(p, Math.min(1, 0.4 / q));
              return q < 1.1 ? by(p, 1.1 / q) : p;
            }} />
          </>
        )}
      </Stage>
      <Readout>
        Largest error on K: {err < 1e-8 ? "below 0.00000001" : err.toFixed(err < 1e-3 ? 8 : 4)} (green is small, red is large). {inside ? "The pole a lies in the hole. Powers of 1/z do the work: the pole was pushed to 0, but it must stay in the hole." : `The pole a is outside and can be pushed to ∞: here a polynomial of degree ${n}. The nearer a is to K, the slower it goes.`}
      </Readout>
    </Viz>
  );
}
