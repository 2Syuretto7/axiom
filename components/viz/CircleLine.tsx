"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Circ, Dot, FullLine, Handle, Stage, f, type Pt } from "./geo";

/** A circle (x − a)² + (y − b)² = r² and a line y = mx + k: substitute and read the discriminant. */
export function CircleLine() {
  const [C, setC] = useState<Pt>({ x: 1, y: 0 });
  const [r, setR] = useState(3);
  const [m, setM] = useState(0.5);
  const [k, setK] = useState(2);
  const a = C.x;
  const b = C.y;
  // (x − a)² + (mx + k − b)² = r²  →  (1 + m²)x² + 2(m(k − b) − a)x + a² + (k − b)² − r² = 0
  const A = 1 + m * m;
  const B = 2 * (m * (k - b) - a);
  const Cc = a * a + (k - b) ** 2 - r * r;
  const disc = B * B - 4 * A * Cc;
  const near = Math.abs(disc) < 1e-9;
  const xs = disc > 1e-9 ? [(-B - Math.sqrt(disc)) / (2 * A), (-B + Math.sqrt(disc)) / (2 * A)] : near ? [-B / (2 * A)] : [];
  const pts = xs.map((x) => ({ x, y: m * x + k }));
  const D = -2 * a;
  const E = -2 * b;
  const F = a * a + b * b - r * r;
  const term = (v: number, t: string) => (v === 0 ? "" : ` ${v < 0 ? "−" : "+"} ${f(Math.abs(v))}${t}`);
  const sq = (v: number, name: string) => (v === 0 ? `${name}²` : `(${name}${term(-v, "")})²`);
  const lead = (v: number, t: string) => (v === 1 ? t : v === -1 ? `−${t}` : `${f(v)}${t}`);
  const grid = (p: Pt) => ({ x: Math.round(p.x * 2) / 2, y: Math.round(p.y * 2) / 2 });
  const verdict = disc > 1e-9 ? "two meeting points" : near ? "one meeting point: the line is a tangent" : "no meeting points";
  return (
    <Viz>
      <Controls>
        <Stepper label="r" value={r} min={1} max={5} step={0.5} onChange={setR} format={(v) => f(v)} />
        <Stepper label="m" value={m} min={-3} max={3} step={0.25} onChange={setM} format={(v) => f(v)} />
        <Stepper label="k" value={k} min={-6} max={6} step={0.5} onChange={setK} format={(v) => f(v)} />
      </Controls>
      <Stage xmin={-7} xmax={7} ymin={-6} ymax={6} width={460} grid axes label={`Circle with centre (${f(a)}, ${f(b)}) and radius ${f(r)}, and the line y = ${f(m)}x + ${f(k)}: ${verdict}.`}>
        {(s) => (
          <>
            <Circ c={C} r={r} s={s} cls="tone-a" width={2} />
            <FullLine a={{ x: 0, y: k }} b={{ x: 1, y: m + k }} s={s} cls="tone-b" width={2} />
            {pts.map((p, i) => (
              <Dot key={i} p={p} s={s} cls="tone-c" />
            ))}
            <Handle p={C} s={s} name="centre" onMove={setC} constrain={grid} step={0.5} snap={0.5} labelOffset={{ x: 0, y: 20 }} />
          </>
        )}
      </Stage>
      <p className="mono-line">
        <span className="tone-a">
          <span className="nowrap">
            {sq(a, "x")} + {sq(b, "y")} = {f(r * r)}
          </span>{" "}
          ·{" "}
          <span className="nowrap">
            x² + y²{term(D, "x")}
            {term(E, "y")}
            {term(F, "")} = 0
          </span>
        </span>
      </p>
      <p className="mono-line">
        substituting <span className="nowrap">y = {m === 0 ? f(k) : <>{lead(m, "x")}{term(k, "")}</>}:</span>{" "}
        <span className="nowrap">
          {lead(A, "x²")}
          {term(B, "x")}
          {term(Cc, "")} = 0
        </span>
      </p>
      <p className="mono-line">
        discriminant = <span className="hot">{f(near ? 0 : disc)}</span> → {verdict}
      </p>
      <Readout>
        {`The meeting points are the solutions of one quadratic in x. Its discriminant is ${disc > 1e-9 ? "positive" : near ? "zero" : "negative"}, so there ${disc > 1e-9 ? "are two" : near ? "is exactly one" : "are none"}. Drag the centre, or change r, m and k.`}
      </Readout>
    </Viz>
  );
}
