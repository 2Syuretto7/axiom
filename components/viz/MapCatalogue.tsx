"use client";

import { useState } from "react";
import { abs, arg, by, type C, c, Curve, exp, inv, ipow, log, minus, over, Pair, plus, polar, sample, show, sin, sqrt, times } from "./complex";
import { Dot, Handle, Stage } from "./geo";
import { Choice, Controls, Readout, Viz } from "./parts";

const PI = Math.PI;
type Entry = { label: string; f: (z: C) => C; box: [number, number, number, number]; out: [number, number, number, number]; net: C[][]; rim: C[][]; clamp: (z: C) => C; start: C; text: string };
const seg = (a: C, b: C, n = 140) => sample((t) => plus(a, by(minus(b, a), t)), 0, 1, n);
const polarNet = (r0: number, r1: number, w: number, m: number, n: number) => [
  ...Array.from({ length: m }, (_, j) => sample((t) => polar(r0 + ((r1 - r0) * (j + 1)) / (m + 1), t), 0.001, w - 0.001, 160)),
  ...Array.from({ length: n }, (_, j) => sample((r) => polar(r, (w * (j + 1)) / (n + 1)), Math.max(r0, 0.004), r1, 160)),
];
const boxNet = (x0: number, x1: number, y0: number, y1: number, m: number, n: number) => [
  ...Array.from({ length: m }, (_, j) => { const x = x0 + ((x1 - x0) * (j + 1)) / (m + 1); return seg(c(x, y0), c(x, y1)); }),
  ...Array.from({ length: n }, (_, j) => { const y = y0 + ((y1 - y0) * (j + 1)) / (n + 1); return seg(c(x0, y), c(x1, y)); }),
];
const disc = (z: C) => { const u = c(z.x, Math.max(0.02, z.y)); return abs(u) > 0.98 ? by(u, 0.98 / abs(u)) : u; };
const boxed = (x0: number, x1: number, y0: number, y1: number) => (z: C) => c(Math.min(x1 - 0.02, Math.max(x0 + 0.02, z.x)), Math.min(y1, Math.max(y0 + 0.02, z.y)));
const up = (z: C) => c(z.x, Math.max(z.y, 1e-9));
const upRoot = (z: C) => { const r = sqrt(z); return r.y < 0 ? by(r, -1) : r; };
const MAPS: Record<string, Entry> = {
  power: { label: "z³ on a sector", f: (z) => ipow(z, 3), box: [-0.3, 1.8, -0.3, 1.8], out: [-3, 3, -0.6, 5.4], net: polarNet(0, 1.7, PI / 3, 6, 5), rim: [seg(c(0), c(1.7)), seg(c(0), polar(1.7, PI / 3))], clamp: (z) => polar(Math.min(1.7, Math.max(0.05, abs(z))), Math.min(PI / 3 - 0.02, Math.max(0.02, arg(z)))), start: polar(1.1, 0.5), text: "The angle 60° at 0 is opened to 180°. The sector becomes the upper half-plane." },
  mobius: { label: "(1 + z)/(1 − z) on the half-disc", f: (z) => over(plus(c(1), z), minus(c(1), z)), box: [-1.2, 1.2, -0.4, 2], out: [-0.6, 5.4, -0.6, 5.4], net: polarNet(0, 1, PI, 5, 7), rim: [seg(c(-1), c(0.999)), sample((t) => polar(1, t), 0.001, PI)], clamp: disc, start: c(0.2, 0.5), text: "The corner at 1 goes to ∞, the corner at −1 to 0. The half-disc becomes the first quadrant." },
  log: { label: "log z on the half-disc", f: (z) => log(up(z)), box: [-1.2, 1.2, -0.4, 2], out: [-5, 1, -1, 5], net: polarNet(0, 1, PI, 5, 7), rim: [seg(c(1), c(0.004)), seg(c(-1, 1e-9), c(-0.004, 1e-9)), sample((t) => polar(1, t), 0, PI - 1e-9)], clamp: disc, start: c(0.2, 0.5), text: "Rays become horizontal lines. The half-disc becomes a half strip of height π; the point 0 goes to its far end." },
  joukowski: { label: "−½(z + 1/z) on the half-disc", f: (z) => by(plus(z, inv(z)), -0.5), box: [-1.2, 1.2, -0.4, 2], out: [-3, 3, -0.6, 5.4], net: polarNet(0, 1, PI, 6, 7), rim: [seg(c(-1), c(-0.004)), seg(c(1), c(0.004)), sample((t) => polar(1, t), 0, PI)], clamp: disc, start: c(0.2, 0.5), text: "The arc is pressed flat to the segment from −1 to 1. The half-disc becomes the upper half-plane, and the net becomes ellipses and hyperbolas." },
  sine: { label: "sin z on a half strip", f: sin, box: [-2, 2, -0.5, 3.5], out: [-3, 3, -0.6, 5.4], net: boxNet(-PI / 2, PI / 2, 0, 3.4, 7, 8), rim: [seg(c(-PI / 2, 3.4), c(-PI / 2, 0)), seg(c(-PI / 2, 0), c(PI / 2, 0)), seg(c(PI / 2, 0), c(PI / 2, 3.4))], clamp: boxed(-PI / 2, PI / 2, 0, 3.4), start: c(0.5, 0.8), text: "Two right angles are opened to straight angles. The half strip becomes the upper half-plane." },
  strip: { label: "exp z on a strip", f: exp, box: [-3.5, 1.9, -1, 4.4], out: [-3, 3, -0.6, 5.4], net: boxNet(-3.4, 1.8, 0, PI, 8, 5), rim: [seg(c(-3.4, 0), c(1.8, 0)), seg(c(-3.4, PI), c(1.8, PI))], clamp: boxed(-3.4, 1.8, 0, PI), start: c(0.4, 1), text: "The strip of height π becomes the upper half-plane. The far left end shrinks to the point 0." },
  wall: { label: "√(z² + 1) above a wall", f: (z) => upRoot(plus(times(z, z), c(1))), box: [-2.6, 2.6, -0.6, 4.6], out: [-3, 3, -0.6, 5.4], net: boxNet(-2.6, 2.6, 0, 4.5, 8, 9).map((l) => l.map(up)), rim: [seg(c(-2.6, 0), c(-1e-7, 1e-9)), seg(c(-1e-7, 0), c(-1e-7, 1)), seg(c(1e-7, 1), c(1e-7, 0)), seg(c(1e-7, 1e-9), c(2.6, 0))], clamp: boxed(-2.6, 2.6, 0, 4.5), start: c(0.6, 0.6), text: "The half-plane with a wall from 0 to i becomes the plain half-plane. The two sides of the wall become the segments from −1 to 0 and from 0 to 1." },
};
/** Standard conformal maps: a net on the region and its image. */
export function MapCatalogue() {
  const [k, setK] = useState("sine");
  const [z, setZ] = useState<C>(MAPS.sine.start);
  const m = MAPS[k];
  const w = m.f(z);
  const rimCls = ["tone-c", "tone-b", "tone-a", "tone-c"];
  const pic = (g: (u: C) => C, s: Parameters<typeof Curve>[0]["s"]) => (
    <>
      {m.net.map((l, j) => <Curve key={j} pts={l.map(g)} s={s} width={0.9} opacity={0.45} />)}
      {m.rim.map((l, j) => <Curve key={`b${j}`} pts={l.map(g)} s={s} cls={rimCls[j % 4]} width={3.5} />)}
    </>
  );
  const [a, b, d, e] = m.box;
  const [a2, b2, d2, e2] = m.out;
  return (
    <Viz label="a catalogue of maps">
      <Controls>
        <Choice label="map" options={Object.keys(MAPS).map((v) => ({ value: v, label: MAPS[v].label }))} value={k} onChange={(v) => { setK(v); setZ(MAPS[v].start); }} />
      </Controls>
      <Pair
        left={<Stage xmin={a} xmax={b} ymin={d} ymax={e} label="A region with a net of curves" grid={false} axes>{(s) => <>{pic((u) => u, s)}<Handle p={z} s={s} name="z" onMove={(u) => setZ(m.clamp(u))} /></>}</Stage>}
        right={<Stage xmin={a2} xmax={b2} ymin={d2} ymax={e2} label="The image of the region" grid={false} axes>{(s) => <>{pic(m.f, s)}<Dot p={w} s={s} name="w" /></>}</Stage>} />
      <Readout>
        z = {show(z)} goes to w = {show(w)}. {m.text} Each coloured edge goes to the edge of the same colour.
      </Readout>
    </Viz>
  );
}
