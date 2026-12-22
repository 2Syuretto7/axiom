"use client";

import { useState } from "react";
import { abs, type C, c, Curve, minus, Paint, plus, show } from "./complex";
import { Dot, Handle, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";
import { ellipticK, snC } from "./special";

/** The net of rectangles of Jacobi's sn, with its values. */
export function SnRectangles() {
  const [k, setK] = useState(0.7);
  const [z, setZ] = useState<C>(c(1, 0.8));
  const K = ellipticK(k);
  const L = ellipticK(Math.sqrt(1 - k * k));
  const w = snC(z, k);
  const X = 7;
  const Y = 4.4;
  const cols = Array.from({ length: 21 }, (_, j) => (2 * (j - 10) + 1) * K).filter((x) => Math.abs(x) < X);
  const rows = Array.from({ length: 41 }, (_, j) => (j - 20) * L).filter((y) => Math.abs(y) < Y);
  const spots = (m0: number) => { const out: C[] = []; for (let i = -9; i <= 9; i++) for (let j = -15; j <= 15; j++) { const p = c(2 * i * K, (2 * j + m0) * L); if (Math.abs(p.x) < X && Math.abs(p.y) < Y) out.push(p); } return out; };
  const copies = [-2, -1, 0, 1, 2].flatMap((i) => [-3, -2, -1, 0, 1, 2, 3].flatMap((j) => { const p = plus(z, c(4 * i * K, 2 * j * L)); const q = c(2 * K - z.x + 4 * i * K, 2 * j * L - z.y); return [p, q]; })).filter((p) => Math.abs(p.x) < X && Math.abs(p.y) < Y && abs(minus(p, z)) > 1e-6);
  return (
    <Viz label="the sine with two periods">
      <Controls><Stepper label="k" value={k} min={0.05} max={0.95} step={0.05} onChange={setK} format={(v) => fmt(v, 2)} /></Controls>
      <Stage xmin={-X} xmax={X} ymin={-Y} ymax={Y} width={640} label="Rectangles on which sn maps to a half-plane" grid={false}>
        {(s) => (
          <>
            <Paint s={s} at={(p) => { const v = snC(p, k); return v.y > 0 ? [60, 90, 170, 70] : [0, 0, 0, 0]; }} />
            {cols.map((x) => <Curve key={x} pts={[c(x, -Y), c(x, Y)]} s={s} width={1.2} />)}
            {rows.map((y) => <Curve key={`y${y}`} pts={[c(-X, y), c(X, y)]} s={s} width={1.2} />)}
            <Curve pts={[c(-K), c(3 * K), c(3 * K, 2 * L), c(-K, 2 * L)]} s={s} closed cls="tone-c" width={3} />
            {spots(0).map((p, j) => <Dot key={`n${j}`} p={p} s={s} cls="tone-b" />)}
            {spots(1).map((p, j) => <Dot key={`p${j}`} p={p} s={s} cls="tone-c" />)}
            {copies.map((p, j) => <Dot key={`q${j}`} p={p} s={s} cls="tone-a" />)}
            <Handle p={z} s={s} name="z" onMove={setZ} />
          </>
        )}
      </Stage>
      <Readout>
        K = {fmt(K, 3)}, K′ = {fmt(L, 3)}; periods 4K = {fmt(4 * K, 3)} and 2iK′ = {fmt(2 * L, 3)}i. z = {show(z)}, sn z = {show(w, 3)}. Green: zeros; red: poles; blue: all other points with the same value as z, two in each red cell.
      </Readout>
    </Viz>
  );
}
