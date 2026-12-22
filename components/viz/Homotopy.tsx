"use client";

import { useState } from "react";
import { abs, arg, Arrow, by, type C, c, Curve, integral, inv, minus, over, plus, sample, show } from "./complex";
import { Circ, Dot, Handle, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";

/** Deforming a path with fixed ends; or a net of squares that builds a fence round a hole. */
export function Homotopy({ mode }: { mode?: string }) {
  const [s0, setS] = useState(0);
  const [q, setQ] = useState<C>(c(0.3, 0.9));
  const [n, setN] = useState(2);
  const [m, setM] = useState<C>(c(0.2, 0.1));
  if (mode === "holes") {
    const h = 1 / n;
    const blob = sample((t) => plus(m, c(0.75 * Math.cos(t) + 0.2 * Math.cos(2 * t), 0.5 * Math.sin(t) + 0.15 * Math.sin(3 * t))), 0, 2 * Math.PI, 300);
    const cells = new Set<string>();
    blob.forEach((b) => {
      for (const v of [0, 0.25, 0.5, 0.75, 1]) cells.add([Math.floor((m.x + (b.x - m.x) * v) / h), Math.floor((m.y + (b.y - m.y) * v) / h)].join());
    });
    const list = [...cells].map((k) => k.split(",").map(Number));
    const has = (i: number, j: number) => cells.has([i, j].join());
    const edges: [C, C][] = [];
    list.forEach(([i, j]) => {
      const P = (a: number, b: number) => c((i + a) * h, (j + b) * h);
      if (!has(i, j - 1)) edges.push([P(0, 0), P(1, 0)]);
      if (!has(i + 1, j)) edges.push([P(1, 0), P(1, 1)]);
      if (!has(i, j + 1)) edges.push([P(1, 1), P(0, 1)]);
      if (!has(i - 1, j)) edges.push([P(0, 1), P(0, 0)]);
    });
    const v = edges.reduce((t, [a, b]) => t + arg(over(minus(b, m), minus(a, m))), 0) / (2 * Math.PI);
    const out = edges.some(([a, b]) => abs(a) > 2.1 || abs(b) > 2.1);
    return (
      <Viz label="a fence round a hole">
        <Controls>
          <Stepper label="squares per unit" value={n} min={1} max={8} onChange={setN} />
        </Controls>
        <Stage xmin={-2.5} xmax={2.5} ymin={-2.2} ymax={2.2} label="A region with a hole, a net of squares and the fence">
          {(s) => (
            <>
              <circle cx={s.x(0)} cy={s.y(0)} r={2.1 * s.k} fill="var(--link)" opacity={0.12} />
              <Circ c={c(0)} r={2.1} s={s} />
              {list.map(([i, j]) => <rect key={`${i},${j}`} x={s.x(i * h)} y={s.y((j + 1) * h)} width={h * s.k} height={h * s.k} fill="var(--success)" fillOpacity={0.12} stroke="currentColor" strokeWidth={0.5} opacity={0.7} />)}
              <path d={`${blob.map((b, j) => `${j ? "L" : "M"}${s.x(b.x).toFixed(1)} ${s.y(b.y).toFixed(1)}`).join("")}Z`} fill="var(--bg, #fff)" stroke="currentColor" strokeWidth={1.6} />
              {edges.map(([a, b], j) => <Arrow key={j} a={a} b={b} s={s} cls="tone-b" width={2.4} />)}
              <Handle p={m} s={s} name="a" onMove={setM} constrain={(p) => (abs(p) > 1 ? by(p, 1 / abs(p)) : p)} />
            </>
          )}
        </Stage>
        <Readout>
          All squares that meet the hole are taken, and edges between two of them cancel. What is left is a closed fence in Ω. {out ? "Here the squares are too large: the fence leaves the region. Take a finer net." : `Its winding number about a is ${v.toFixed(2)}, so a loop in Ω goes round a point that is not in Ω.`}
        </Readout>
      </Viz>
    );
  }
  const F = (t: number) => c(-2 + 4 * t, (1 - 2 * s0) * 1.7 * Math.sin(Math.PI * t) + 0.35 * Math.sin(3 * Math.PI * t) * (1 - s0));
  const pts = sample(F, 0, 1, 1200);
  const start = sample((t) => c(-2 + 4 * t, 1.7 * Math.sin(Math.PI * t) + 0.35 * Math.sin(3 * Math.PI * t)), 0, 1, 1200);
  const f = (z: C) => inv(minus(z, q));
  const v = integral(f, pts);
  const v0 = integral(f, start);
  const near = pts.some((p) => abs(minus(p, q)) < 0.04);
  const same = abs(minus(v, v0)) < 0.05;
  return (
    <Viz label="a rubber band between two nails">
      <Controls>
        <Stepper label="s" value={s0} min={0} max={1} step={0.05} onChange={setS} format={(x) => x.toFixed(2)} />
      </Controls>
      <Stage xmin={-2.6} xmax={2.6} ymin={-2.1} ymax={2.3} label="A path that is deformed with fixed ends, and a singular point">
        {(s) => (
          <>
            {[0, 0.2, 0.4, 0.6, 0.8, 1].map((r) => <Curve key={r} pts={sample((t) => c(-2 + 4 * t, (1 - 2 * r) * 1.7 * Math.sin(Math.PI * t) + 0.35 * Math.sin(3 * Math.PI * t) * (1 - r)), 0, 1)} s={s} width={0.8} opacity={0.3} />)}
            <Curve pts={pts} s={s} cls="tone-a" width={3.2} />
            <Dot p={c(-2)} s={s} name="α" />
            <Dot p={c(2)} s={s} name="β" />
            <Handle p={q} s={s} name="p" onMove={setQ} />
          </>
        )}
      </Stage>
      <Readout>
        {near ? "The band touches p: the integral has no meaning here." : `∫ dz/(z − p) along the band: ${show(v)}. At s = 0 it was ${show(v0)}. ${same ? "Nothing has changed: the band has not yet passed p." : "The band has passed p, and the integral has jumped by 2πi, up or down."}`}
      </Readout>
    </Viz>
  );
}
