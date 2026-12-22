"use client";

import { useState } from "react";
import { abs, type C, c, Curve, Pair, plus, polar, sample, show, times } from "./complex";
import { Circ, Dot, Handle, Poly, Seg, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

type V = [number, number, number];
const up = (z: C): V => {
  const n = 1 + z.x * z.x + z.y * z.y;
  return [z.x / n, z.y / n, (n - 1) / n];
};

/** Stereographic projection from the north pole of a sphere of diameter 1 that rests on the plane at 0. */
export function RiemannSphere() {
  const [z, setZ] = useState<C>(c(1.2, 0.6));
  const [turnBy, setTurn] = useState(20);
  const [kind, setKind] = useState<"line" | "circle">("line");
  const a = (turnBy * Math.PI) / 180;
  const tilt = 0.42;
  // Parallel projection of space on to the page, turned by a about the vertical axis.
  const v = ([x, y, h]: V): C => {
    const X = x * Math.cos(a) - y * Math.sin(a);
    const Y = x * Math.sin(a) + y * Math.cos(a);
    return c(X, Y * Math.sin(tilt) + h * Math.cos(tilt));
  };
  const flat = (w: C) => v([w.x, w.y, 0]);
  const shape =
    kind === "line"
      ? sample((t) => plus(z, times(polar(Math.tan(t), 0), c(0.4, 1))), -1.56, 1.56, 240)
      : sample((t) => plus(z, polar(0.6, t)), 0, 2 * Math.PI, 120);
  const N = v([0, 0, 1]);
  const P = v(up(z));
  const ring = (r: number) => sample((t) => v(up(polar(r, t))), 0, 2 * Math.PI, 80);
  return (
    <Viz label="the plane rolled up into a sphere">
      <Controls>
        <Choice label="through z" options={[{ value: "line", label: "a line" }, { value: "circle", label: "a circle round z" }]} value={kind} onChange={setKind} />
        <Stepper label="turn the sphere" value={turnBy} min={-180} max={180} step={20} onChange={setTurn} format={(n) => `${n}°`.replace("-", "−")} />
      </Controls>
      <Pair
        names={["the plane", "the sphere on the plane"]}
        left={
          <Stage xmin={-3} xmax={3} ymin={-3} ymax={3} grid axes label="The complex plane with the point z">
            {(s) => (
              <>
                <Circ c={c(0)} r={1} s={s} dash="4 4" />
                <Curve pts={shape} s={s} cls="tone-b" />
                <Handle p={z} s={s} name="z" onMove={setZ} />
              </>
            )}
          </Stage>
        }
        right={
          <Stage xmin={-2} xmax={2} ymin={-1.7} ymax={2.3} label="The sphere, its north pole N, the ray through P and the image of the line or circle">
            {(s) => (
              <>
                <Poly pts={[c(-1.9, -1.9), c(1.9, -1.9), c(1.9, 1.9), c(-1.9, 1.9)].map(flat)} s={s} fill="currentColor" opacity={0.05} width={0.6} />
                <Circ c={v([0, 0, 0.5])} r={0.5} s={s} width={1.2} />
                <Curve pts={ring(1)} s={s} width={1} dash="4 4" />
                <Curve pts={sample((t) => flat(polar(1, t)), 0, 6.2832)} s={s} width={0.8} dash="4 4" />
                <Curve pts={shape.map((w) => v(up(w)))} s={s} cls="tone-b" width={2.5} />
                <Curve pts={shape.filter((w) => abs(w) < 2.6).map(flat)} s={s} cls="tone-b" width={1} />
                <Seg a={N} b={flat(z)} s={s} cls="tone-c" width={1.4} />
                <Dot p={N} s={s} name="N" offset={{ x: 0, y: -10 }} />
                <Dot p={P} s={s} name="P" cls="tone-a" offset={{ x: 12, y: -4 }} />
                <Dot p={flat(z)} s={s} name="z" cls="tone-a" offset={{ x: 8, y: 16 }} />
              </>
            )}
          </Stage>
        }
      />
      <Readout>
        z = {show(z)} has the height {up(z)[2].toFixed(3)} on the sphere. {kind === "line" ? "Every line becomes a circle through the north pole." : "Every circle becomes a circle."} The farther z runs out, in whatever direction, the nearer P comes to N.
      </Readout>
    </Viz>
  );
}
