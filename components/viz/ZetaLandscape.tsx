"use client";

import { useState } from "react";
import { abs, type C, c, minus, Paint, shade, show } from "./complex";
import { Dot, Handle, Seg, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { xiC, ZEROS, zetaC } from "./special";

/** Phase portrait of ζ with a point s and its mirror 1 − s. */
export function ZetaLandscape() {
  const [p, setP] = useState<C>(c(2, 3));
  const [k, setK] = useState<"zeta" | "xi">("zeta");
  const [up, setUp] = useState(0);
  const f = k === "zeta" ? zetaC : xiC;
  const m = minus(c(1), p);
  const small = (z: C) => (abs(z) < 0.001 ? (abs(z) === 0 ? "0" : `modulus ${abs(z).toExponential(1).replace(/e-(\d+)/, (_, d: string) => ` · 10⁻${[...d].map((q) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[+q]).join("")}`)}`) : show(z, 3));
  return (
    <Viz label="the landscape of zeta">
      <Controls>
        <Choice label="colours show" options={[{ value: "zeta", label: "ζ" }, { value: "xi", label: "ξ" }]} value={k} onChange={setK} />
        <Stepper label="height of the window" value={up} min={0} max={24} step={4} onChange={(v) => { setUp(v); setP(c(p.x, Math.max(v - 9, Math.min(v + 9, p.y - up + v)))); }} />
      </Controls>
      <Stage xmin={-9} xmax={9} ymin={up - 10} ymax={up + 10} width={480} label="Colour portrait of the zeta function" grid={false} axes>
        {(s) => (
          <>
            <Paint s={s} at={(z) => shade(f(z))} n={170} opacity={0.7} />
            <rect x={s.x(0)} y={s.y(up + 10)} width={s.k} height={20 * s.k} fill="#fff" opacity={0.35} />
            <Seg a={c(0.5, up - 10)} b={c(0.5, up + 10)} s={s} width={1.6} dash="5 4" />
            {ZEROS.filter((y) => y < up + 10).map((y) => <Dot key={y} p={c(0.5, y)} s={s} cls="tone-c" />)}
            {k === "zeta" && up < 10 ? [-2, -4, -6, -8].map((x) => <Dot key={x} p={c(x)} s={s} cls="tone-b" />) : null}
            <Dot p={c(1)} s={s} name="1" />
            {Math.abs(m.y - up) < 10 ? <Dot p={m} s={s} name="1 − s" cls="tone-a" /> : null}
            <Handle p={p} s={s} name="s" onMove={setP} />
          </>
        )}
      </Stage>
      <Readout>
        s = {show(p)}: ζ(s) = {small(zetaC(p))}, ζ(1 − s) = {small(zetaC(m))}. But ξ(s) = {small(xiC(p))} and ξ(1 − s) = {small(xiC(m))} are equal. The light band is the critical strip. Green: trivial zeros. Red: zeros on the line Re s = ½; the first is at height 14.13.
      </Readout>
    </Viz>
  );
}
