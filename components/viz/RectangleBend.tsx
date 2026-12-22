"use client";

import { useMemo, useState } from "react";
import { by, type C, c, Curve, minus, over, Pair, plus, sample, show } from "./complex";
import { Dot, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";
import { ellipticF, ellipticK, modulusFor, snC } from "./special";

/** The equivalence of two rectangles that keeps three corners: the fourth lands on a side. */
export function RectangleBend() {
  const [r, setR] = useState(1.2);
  const [t, setT] = useState(1.6);
  const [show4, setShow] = useState<"net" | "corner">("net");
  const data = useMemo(() => {
    const k = modulusFor(r / 2);
    const l = modulusFor(t / 2);
    const K = ellipticK(k);
    const L = ellipticK(l);
    const a = 1 / k;
    const b = 1 / l;
    // Möbius map of the half-plane with −1 ↦ −1, 1 ↦ 1, a ↦ b
    const q = ((a - 1) / (a + 1)) * ((b + 1) / (b - 1));
    const g = (w: C) => { const m = by(over(minus(w, c(1)), plus(w, c(1))), 1 / q); return over(plus(c(1), m), minus(c(1), m)); };
    const map = (z: C) => {
      const w = g(snC(by(z, K), k));
      const u = by(ellipticF(c(w.x, Math.max(w.y, 1e-12)), l), 1 / L);
      return c(u.x, Math.abs(u.y));
    };
    const e = 1e-6;
    const xs = Array.from({ length: 17 }, (_, i) => -1 + i / 8);
    const m = Math.max(2, Math.round(r * 8));
    const ys = Array.from({ length: m + 1 }, (_, j) => (r * j) / m);
    const grade = (u: number) => (1 - Math.cos(Math.PI * u)) / 2;
    const upright = xs.map((x) => sample((u) => c(Math.max(-1 + e, Math.min(1 - e, x)), e + (r - 2 * e) * grade(u)), 0, 1, 90));
    const flat = ys.map((y) => sample((u) => c(-1 + e + (2 - 2 * e) * grade(u), Math.max(e, Math.min(r - e, y))), 0, 1, 140));
    return { upright, flat, images: [upright.map((p) => p.map(map)), flat.map((p) => p.map(map))], corner: map(c(-1 + 1e-9, r - 1e-9)) };
  }, [r, t]);
  const top = Math.max(r, t) + 0.25;
  const box = { xmin: -1.4, xmax: 1.4, ymin: -0.2, ymax: top, grid: false } as const;
  const frame = (h: number) => [c(-1), c(1), c(1, h), c(-1, h)];
  const same = Math.abs(r - t) < 1e-9;
  return (
    <Viz label="three corners fixed">
      <Controls>
        <Stepper label="height r of R" value={r} min={0.4} max={2.4} step={0.2} onChange={setR} format={(x) => fmt(x, 1)} />
        <Stepper label="height s of S" value={t} min={0.4} max={2.4} step={0.2} onChange={setT} format={(x) => fmt(x, 1)} />
        <Choice label="show" options={[{ value: "net", label: "whole net" }, { value: "corner", label: "edge only" }]} value={show4} onChange={setShow} />
      </Controls>
      <Pair names={["R", "S"]}
        left={<Stage {...box} label="Rectangle R with a net">{(s) => <>{show4 === "net" && [...data.upright, ...data.flat].map((p, j) => <Curve key={j} pts={p} s={s} cls="tone-a" width={1} />)}<Curve pts={frame(r)} s={s} closed width={2} /><Curve pts={[c(-1, r), c(1, r)]} s={s} cls="tone-b" width={5} />{[c(-1), c(1), c(1, r)].map((p, j) => <Dot key={`d${j}`} p={p} s={s} name={["A", "B", "C"][j]} />)}<Dot p={c(-1, r)} s={s} name="D" cls="tone-c" /></>}</Stage>}
        right={<Stage {...box} label="Rectangle S with the image of the net">{(s) => <>{show4 === "net" && data.images.flat().map((p, j) => <Curve key={j} pts={p} s={s} cls="tone-a" width={1} />)}<Curve pts={frame(t)} s={s} closed width={2} /><Curve pts={t > r ? [data.corner, c(-1, t), c(1, t)] : [data.corner, c(1, t)]} s={s} cls="tone-b" width={5} />{[c(-1), c(1), c(1, t)].map((p, j) => <Dot key={`d${j}`} p={p} s={s} name={["A", "B", "C"][j]} />)}<Dot p={data.corner} s={s} name="D" cls="tone-c" /></>}</Stage>} />
      <Readout>
        {same ? "The rectangles are equal: f(z) = z, and the fourth corner D goes to the corner." : `The corner D of R goes to ${show(data.corner, 3)}, ${t > r ? "on the left side, below the corner of S: the green upper side of R goes round the corner in the shape of an L" : "on the upper side, right of the corner of S: the green upper side of R covers only a part of the upper side"}.`}
      </Readout>
    </Viz>
  );
}
