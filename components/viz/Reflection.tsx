"use client";

import { useState } from "react";
import { by, type C, c, conj, Curve, exp, Pair, plus, sample, show, sin, times } from "./complex";
import { Dot, Handle, Stage } from "./geo";
import { Choice, Controls, Readout, Viz } from "./parts";

const REF: Record<string, { f: (z: C) => C; label: string }> = {
  a: { f: (z) => by(times(z, z), 0.5), label: "z²/2" },
  b: { f: exp, label: "eᶻ" },
  c: { f: (z) => by(sin(z), 1.4), label: "1.4 sin z" },
};

/** The reflection principle: f in the upper half-plane decides f in the lower one. */
export function Reflection() {
  const [k, setK] = useState("a");
  const [m, setM] = useState<C>(c(0.8, 0.9));
  const { f } = REF[k];
  const F = (t: number): C => {
    const a = 2 * Math.PI * t;
    return plus(m, c(0.45 * Math.cos(a) + 0.16 * Math.cos(2 * a), 0.45 * Math.sin(a) - 0.1 * Math.cos(3 * a)));
  };
  const shape = sample(F, 0, 1, 200);
  const down = shape.map(conj);
  const plane = (pts: C[], low: C[], h: number, handle: boolean) => (
    <Stage xmin={-3} xmax={3} ymin={-3} ymax={3} width={360} label={handle ? "The z-plane" : "The w-plane"} axes>
      {(s) => (
        <>
          <rect x={0} y={0} width={360} height={s.y(0)} fill="var(--link)" opacity={0.07} />
          <Curve pts={pts} s={s} cls="tone-a" fill="currentColor" closed width={h} />
          <Curve pts={low} s={s} cls="tone-c" fill="currentColor" closed width={h} />
          {handle ? <Handle p={m} s={s} name="z" onMove={setM} constrain={(p) => c(Math.max(-2, Math.min(2, p.x)), Math.max(0.65, Math.min(2, p.y)))} /> : <Dot p={f(m)} s={s} name="f(z)" cls="tone-a" />}
          <Dot p={handle ? conj(m) : f(conj(m))} s={s} name={handle ? "z̄" : "f(z̄)"} cls="tone-c" offset={{ x: 12, y: 20 }} />
        </>
      )}
    </Stage>
  );
  return (
    <Viz label="mirror to mirror">
      <Controls>
        <Choice label="function" options={Object.entries(REF).map(([value, o]) => ({ value, label: o.label }))} value={k} onChange={setK} />
      </Controls>
      <Pair left={plane(shape, down, 2, true)} right={plane(shape.map(f), down.map(f), 2, false)} />
      <Readout>
        f is real on the real axis, so f(z̄) is the mirror image of f(z): f(z) = {show(f(m))}, f(z̄) = {show(f(conj(m)))}. If you know f only above the axis, the mirror gives you the rest, and no other choice is holomorphic.
      </Readout>
    </Viz>
  );
}
