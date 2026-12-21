"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { pts, rk2, type Pt } from "./ode";

/** The type of the origin for X′ = AX, read from the trace T, determinant D and the matrix itself (Hirsch, Smale and Devaney chapters 3 and 4). */
export function classify(a: number, b: number, c: number, d: number): string {
  const T = a + d;
  const D = a * d - b * c;
  const disc = T * T - 4 * D;
  const eps = 1e-12;
  if (D < -eps) return "a saddle";
  if (Math.abs(D) <= eps) {
    if ([a, b, c, d].every((v) => Math.abs(v) <= eps)) return "not isolated: A = 0, so every point is an equilibrium";
    if (Math.abs(T) <= eps) return "not isolated: A is nilpotent, there is a line of equilibria, and the other phase curves are lines parallel to it, moving in opposite directions on its two sides";
    return `not isolated: there is a whole line of equilibria, and every other phase curve is a straight half-line moving ${T < 0 ? "towards" : "away from"} it`;
  }
  if (Math.abs(T) <= eps) return "a centre";
  if (disc < -eps) return T < 0 ? "a spiral sink" : "a spiral source";
  if (disc > eps) return T < 0 ? "a sink (a node)" : "a source (a node)";
  const scalar = Math.abs(b) <= eps && Math.abs(c) <= eps;
  if (scalar) return T < 0 ? "a star sink: every line through the origin is made of phase curves" : "a star source: every line through the origin is made of phase curves";
  return T < 0 ? "a degenerate sink, with a single eigenvector line" : "a degenerate source, with a single eigenvector line";
}

/** Hirsch, Smale and Devaney chapters 2 to 4: the phase portrait of X′ = AX for a matrix chosen entry by entry, beside the trace–determinant plane with the point (tr A, det A) marked. */
export function LinearPortrait({ a: a0 = "-1", b: b0 = "2", c: c0 = "-2", d: d0 = "-1" }: Record<string, string>) {
  const [a2, setA] = useState(Math.round(2 * Number(a0)));
  const [b2, setB] = useState(Math.round(2 * Number(b0)));
  const [c2, setC] = useState(Math.round(2 * Number(c0)));
  const [d2, setD] = useState(Math.round(2 * Number(d0)));
  const a = a2 / 2;
  const b = b2 / 2;
  const c = c2 / 2;
  const d = d2 / 2;
  const T = a + d;
  const D = a * d - b * c;
  const disc = T * T - 4 * D;
  const F = (p: Pt): Pt => [a * p[0] + b * p[1], c * p[0] + d * p[1]];
  const L = 2;
  const seeds: Pt[] = Array.from({ length: 16 }, (_, i) => [1.6 * Math.cos((i * Math.PI) / 8 + 0.1), 1.6 * Math.sin((i * Math.PI) / 8 + 0.1)]);
  const h = 0.01;
  const curves = seeds.map((s) => [...rk2(F, s, -h, 800, 40).reverse(), ...rk2(F, s, h, 800, 40).slice(1)]);
  // Real eigenvalues: the eigenvector lines.
  const lines: Pt[] = [];
  if (disc >= 0) {
    const roots = disc === 0 ? [T / 2] : [(T - Math.sqrt(disc)) / 2, (T + Math.sqrt(disc)) / 2];
    for (const l of roots) {
      let v: Pt | null = null;
      if (Math.abs(b) > 1e-12) v = [b, l - a];
      else if (Math.abs(c) > 1e-12) v = [l - d, c];
      else v = null;
      if (v) {
        const n = Math.hypot(v[0], v[1]);
        lines.push([v[0] / n, v[1] / n]);
      }
    }
    if (Math.abs(b) <= 1e-12 && Math.abs(c) <= 1e-12 && a !== d) lines.push([1, 0], [0, 1]);
  }
  const eig =
    disc >= 0
      ? disc === 0
        ? `a repeated eigenvalue ${fmt(T / 2)}`
        : `eigenvalues ${fmt((T - Math.sqrt(disc)) / 2)} and ${fmt((T + Math.sqrt(disc)) / 2)}`
      : `eigenvalues ${fmt(T / 2)} ± ${fmt(Math.sqrt(-disc) / 2)}i`;
  const kind = classify(a, b, c, d);
  const turning = disc < 0 ? ` Solutions turn ${c > 0 ? "anticlockwise" : "clockwise"}, as the sign of the lower left entry c shows.` : "";
  const step = (label: string, v: number, set: (n: number) => void) => <Stepper label={label} value={v} min={-8} max={8} onChange={set} format={(n) => fmt(n / 2, 1)} />;

  return (
    <Viz label="Planar linear systems">
      <Controls>
        {step("a", a2, setA)}
        {step("b", b2, setB)}
        {step("c", c2, setC)}
        {step("d", d2, setD)}
      </Controls>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        <Plot xmin={-L} xmax={L} ymin={-L} ymax={L} width={300} height={300} label={`Phase portrait of X′ = AX with A = [[${fmt(a)}, ${fmt(b)}], [${fmt(c)}, ${fmt(d)}]].`}>
          {(s) => (
            <>
              {lines.map((v, i) => (
                <line key={`l${i}`} x1={s.x(-3 * v[0])} y1={s.y(-3 * v[1])} x2={s.x(3 * v[0])} y2={s.y(3 * v[1])} stroke="var(--error)" strokeWidth={1.4} strokeDasharray="5 4" />
              ))}
              {curves.map((cv, i) => (
                <polyline key={i} points={pts(cv, s)} fill="none" stroke="var(--link)" strokeWidth={1.4} opacity={0.8} />
              ))}
              {seeds.map((p, i) => {
                const v = F(p);
                const n = Math.hypot(v[0], v[1]);
                if (n < 1e-9) return null;
                const u: Pt = [v[0] / n, v[1] / n];
                const tip: Pt = [p[0] + 0.12 * u[0], p[1] + 0.12 * u[1]];
                return <line key={`ar${i}`} x1={s.x(p[0])} y1={s.y(p[1])} x2={s.x(tip[0])} y2={s.y(tip[1])} stroke="var(--success)" strokeWidth={3} />;
              })}
              <circle cx={s.x(0)} cy={s.y(0)} r={3.5} fill="currentColor" />
            </>
          )}
        </Plot>
        <Plot xmin={-5} xmax={5} ymin={-4} ymax={6} width={300} height={300} label={`The trace–determinant plane, with the point (${fmt(T)}, ${fmt(D)}).`}>
          {(s) => {
            const par: Pt[] = [];
            for (let i = 0; i <= 100; i++) {
              const t = -5 + i / 10;
              par.push([t, (t * t) / 4]);
            }
            return (
              <>
                <polyline points={pts(par, s)} fill="none" stroke="var(--error)" strokeWidth={1.5} />
                <circle cx={s.x(Math.max(-5, Math.min(5, T)))} cy={s.y(Math.max(-4, Math.min(6, D)))} r={5} fill="var(--success)" />
                <text x={s.x(-4.8)} y={s.y(5.5)} fontSize={10} fill="currentColor" opacity={0.7}>spiral sinks</text>
                <text x={s.x(2.4)} y={s.y(5.5)} fontSize={10} fill="currentColor" opacity={0.7}>spiral sources</text>
                <text x={s.x(-4.8)} y={s.y(2.6)} fontSize={10} fill="currentColor" opacity={0.7}>sinks</text>
                <text x={s.x(3.6)} y={s.y(2.6)} fontSize={10} fill="currentColor" opacity={0.7}>sources</text>
                <text x={s.x(-1)} y={s.y(-2.5)} fontSize={10} fill="currentColor" opacity={0.7}>saddles</text>
              </>
            );
          }}
        </Plot>
      </div>
      <Readout>
        A = [[{fmt(a)}, {fmt(b)}], [{fmt(c)}, {fmt(d)}]]: trace {fmt(T)}, determinant {fmt(D)}, T² − 4D = {fmt(disc)}, so {eig}. The origin is {kind}.{turning} {lines.length ? "Dashed lines are the real eigenvector lines; the arrows show the direction of the flow at the starting points." : "The arrows show the direction of the flow at the starting points."}
      </Readout>
    </Viz>
  );
}
