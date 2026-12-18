"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";
import { SpaceView, type P3 } from "./space";

type Kind = "ellipsoid" | "hyp1" | "hyp2" | "cone" | "ellpar" | "hyppar" | "cylinder";
type Axis = "x" | "y" | "z";

const NAMES: Record<Kind, string> = {
  ellipsoid: "ellipsoid",
  hyp1: "hyperboloid of one sheet",
  hyp2: "hyperboloid of two sheets",
  cone: "elliptic cone",
  ellpar: "elliptic paraboloid",
  hyppar: "hyperbolic paraboloid",
  cylinder: "elliptic cylinder",
};

const EQS: Record<Kind, string> = {
  ellipsoid: "x²/a² + y²/b² + z²/c² = 1",
  hyp1: "x²/a² + y²/b² − z²/c² = 1",
  hyp2: "−x²/a² − y²/b² + z²/c² = 1",
  cone: "x²/a² + y²/b² − z²/c² = 0",
  ellpar: "z/c = x²/a² + y²/b²",
  hyppar: "z/c = x²/a² − y²/b²",
  cylinder: "x²/a² + y²/b² = 1",
};

/** Coefficients of F = Q·(x², y², z²) + L·(x, y, z) + K, the surface being F = 0. */
function coeffs(kind: Kind, a: number, b: number, c: number): { Q: P3; L: P3; K: number } {
  const A = 1 / (a * a);
  const B = 1 / (b * b);
  const C = 1 / (c * c);
  switch (kind) {
    case "ellipsoid": return { Q: [A, B, C], L: [0, 0, 0], K: -1 };
    case "hyp1": return { Q: [A, B, -C], L: [0, 0, 0], K: -1 };
    case "hyp2": return { Q: [-A, -B, C], L: [0, 0, 0], K: -1 };
    case "cone": return { Q: [A, B, -C], L: [0, 0, 0], K: 0 };
    case "ellpar": return { Q: [A, B, 0], L: [0, 0, -1 / c], K: 0 };
    case "hyppar": return { Q: [A, -B, 0], L: [0, 0, -1 / c], K: 0 };
    case "cylinder": return { Q: [A, B, 0], L: [0, 0, 0], K: -1 };
  }
}

/** Wireframe curves of the surface. */
function mesh(kind: Kind, a: number, b: number, c: number, R: number): P3[][] {
  const out: P3[][] = [];
  const N = 48;
  const clip = (p: P3): P3 => (p.every((t) => Math.abs(t) <= R * 1.02) ? p : [NaN, NaN, NaN]);
  const curve = (f: (s: number) => P3, s0: number, s1: number) => {
    const ps: P3[] = [];
    for (let i = 0; i <= N; i++) ps.push(clip(f(s0 + ((s1 - s0) * i) / N)));
    out.push(ps);
  };
  const T = 2 * Math.PI;
  const S = (R * 1.5) / Math.max(a, b, 0.5);
  if (kind === "ellipsoid") {
    for (let k = 1; k < 8; k++) { const ph = (k * Math.PI) / 8; curve((t) => [a * Math.sin(ph) * Math.cos(t), b * Math.sin(ph) * Math.sin(t), c * Math.cos(ph)], 0, T); }
    for (let k = 0; k < 8; k++) { const th = (k * Math.PI) / 8; curve((ph) => [a * Math.sin(ph) * Math.cos(th), b * Math.sin(ph) * Math.sin(th), c * Math.cos(ph)], 0, T); }
  } else if (kind === "hyp1" || kind === "cylinder") {
    const U = kind === "hyp1" ? Math.asinh(R / c) : R;
    for (let k = -4; k <= 4; k++) {
      const u = (k * U) / 4;
      if (kind === "hyp1") curve((t) => [a * Math.cosh(u) * Math.cos(t), b * Math.cosh(u) * Math.sin(t), c * Math.sinh(u)], 0, T);
      else curve((t) => [a * Math.cos(t), b * Math.sin(t), u], 0, T);
    }
    for (let k = 0; k < 12; k++) {
      const th = (k * T) / 12;
      if (kind === "hyp1") curve((u) => [a * Math.cosh(u) * Math.cos(th), b * Math.cosh(u) * Math.sin(th), c * Math.sinh(u)], -U, U);
      else curve((z) => [a * Math.cos(th), b * Math.sin(th), z], -R, R);
    }
  } else if (kind === "hyp2") {
    const U = Math.acosh(Math.max(1.0001, R / c));
    for (const sg of [1, -1]) {
      for (let k = 1; k <= 4; k++) { const u = (k * U) / 4; curve((t) => [a * Math.sinh(u) * Math.cos(t), b * Math.sinh(u) * Math.sin(t), sg * c * Math.cosh(u)], 0, T); }
      for (let k = 0; k < 12; k++) { const th = (k * T) / 12; curve((u) => [a * Math.sinh(u) * Math.cos(th), b * Math.sinh(u) * Math.sin(th), sg * c * Math.cosh(u)], 0, U); }
    }
  } else if (kind === "cone" || kind === "ellpar") {
    for (let k = 1; k <= 6; k++) {
      const s = (k * S) / 6;
      if (kind === "cone") { curve((t) => [a * s * Math.cos(t), b * s * Math.sin(t), c * s], 0, T); curve((t) => [a * s * Math.cos(t), b * s * Math.sin(t), -c * s], 0, T); }
      else curve((t) => [a * s * Math.cos(t), b * s * Math.sin(t), c * s * s], 0, T);
    }
    for (let k = 0; k < 12; k++) {
      const th = (k * T) / 12;
      if (kind === "cone") curve((s) => [a * s * Math.cos(th), b * s * Math.sin(th), c * s], -S, S);
      else curve((s) => [a * s * Math.cos(th), b * s * Math.sin(th), c * s * s], 0, S);
    }
  } else {
    for (let k = -5; k <= 5; k++) {
      const u = (k * R) / 5;
      curve((v) => [u, v, c * (u * u / (a * a) - v * v / (b * b))], -R, R);
      curve((v) => [v, u, c * (v * v / (a * a) - u * u / (b * b))], -R, R);
    }
  }
  return out;
}

/** The trace of F = 0 in the plane {axis = k}, by marching squares. */
function trace(F: (p: P3) => number, axis: number, k: number, R: number): [P3, P3][] {
  const n = 72;
  const j = (axis + 1) % 3;
  const l = (axis + 2) % 3;
  const pt = (u: number, v: number): P3 => { const p: P3 = [0, 0, 0]; p[axis] = k; p[j] = u; p[l] = v; return p; };
  const h = (2 * R) / n;
  const val: number[][] = [];
  for (let i = 0; i <= n; i++) { val.push([]); for (let m = 0; m <= n; m++) val[i].push(F(pt(-R + i * h, -R + m * h))); }
  const segs: [P3, P3][] = [];
  for (let i = 0; i < n; i++) for (let m = 0; m < n; m++) {
    const corners: [number, number, number][] = [[i, m, val[i][m]], [i + 1, m, val[i + 1][m]], [i + 1, m + 1, val[i + 1][m + 1]], [i, m + 1, val[i][m + 1]]];
    const cuts: P3[] = [];
    for (let e = 0; e < 4; e++) {
      const [i0, m0, f0] = corners[e];
      const [i1, m1, f1] = corners[(e + 1) % 4];
      if ((f0 < 0) !== (f1 < 0)) {
        const s = f0 / (f0 - f1);
        cuts.push(pt(-R + (i0 + s * (i1 - i0)) * h, -R + (m0 + s * (m1 - m0)) * h));
      }
    }
    if (cuts.length >= 2) segs.push([cuts[0], cuts[1]]);
    if (cuts.length === 4) segs.push([cuts[2], cuts[3]]);
  }
  return segs;
}

/** Describe the trace equation and the kind of conic. */
function describe(Q: P3, L: P3, K: number, axis: number, k: number): { eq: string; kind: string } {
  const names = ["x", "y", "z"];
  const j = (axis + 1) % 3;
  const l = (axis + 2) % 3;
  const [fj, fl] = j < l ? [j, l] : [l, j];
  const r = -(Q[axis] * k * k + L[axis] * k + K);
  const terms: string[] = [];
  for (const i of [fj, fl]) {
    if (Q[i] !== 0) terms.push(`${fmt(Q[i], 3)}${names[i]}²`);
    if (L[i] !== 0) terms.push(`${fmt(L[i], 3)}${names[i]}`);
  }
  const eq = `${terms.join(" + ").replace(/\+ -/g, "− ")} = ${fmt(r, 3)}`;
  const p = Q[fj];
  const q = Q[fl];
  const lin = L[fj] !== 0 || L[fl] !== 0;
  let kind: string;
  if (lin) kind = p !== 0 || q !== 0 ? "a parabola" : "a line";
  else if (p !== 0 && q !== 0) {
    if (p * q > 0) kind = r === 0 ? "a single point" : r * p > 0 ? (Math.abs(p - q) < 1e-12 ? "a circle" : "an ellipse") : "empty (no points)";
    else kind = Math.abs(r) < 1e-12 ? "two crossing lines" : "a hyperbola";
  } else {
    const s = p !== 0 ? p : q;
    kind = s === 0 ? (Math.abs(r) < 1e-12 ? "the whole plane" : "empty (no points)") : r === 0 ? "one line" : r * s > 0 ? "two parallel lines" : "empty (no points)";
  }
  return { eq, kind };
}

/** Quadric surfaces and their traces: slice by a plane parallel to a coordinate plane and see a conic. */
export function QuadricSurface() {
  const [kind, setKind] = useState<Kind>("hyp1");
  const [a, setA] = useState(1.5);
  const [b, setB] = useState(1.5);
  const [c, setC] = useState(2);
  const [axis, setAxis] = useState<Axis>("z");
  const [k, setK] = useState(1);
  const R = 4;
  const { Q, L, K } = coeffs(kind, a, b, c);
  const F = (p: P3) => Q[0] * p[0] * p[0] + Q[1] * p[1] * p[1] + Q[2] * p[2] * p[2] + L[0] * p[0] + L[1] * p[1] + L[2] * p[2] + K;
  const ai = "xyz".indexOf(axis);
  const lines = mesh(kind, a, b, c, R);
  const segs = trace(F, ai, k, R);
  const { eq, kind: conic } = describe(Q, L, K, ai, k);
  const sq = (t: number) => `${fmt(t * t, 3)}`;
  const j = (ai + 1) % 3;
  const l = (ai + 2) % 3;
  const plane = (u: number, v: number): P3 => { const p: P3 = [0, 0, 0]; p[ai] = k; p[j] = u; p[l] = v; return p; };
  return (
    <Viz label="Quadric surfaces and traces">
      <Controls>
        <Choice label="surface" value={kind} onChange={(v) => setKind(v as Kind)} options={(Object.keys(NAMES) as Kind[]).map((key) => ({ value: key, label: NAMES[key] }))} />
        <Stepper label="a" value={a} min={0.5} max={3} step={0.5} onChange={setA} />
        <Stepper label="b" value={b} min={0.5} max={3} step={0.5} onChange={setB} />
        <Stepper label="c" value={c} min={0.5} max={3} step={0.5} onChange={setC} />
        <Choice label="slice by" value={axis} onChange={(v) => setAxis(v as Axis)} options={[{ value: "x", label: "x = k" }, { value: "y", label: "y = k" }, { value: "z", label: "z = k" }]} />
        <Stepper label="k" value={k} min={-3.5} max={3.5} step={0.5} onChange={setK} />
      </Controls>
      <p className="mono-line">
        {NAMES[kind]}: {EQS[kind]}, with a² = {sq(a)}, b² = {sq(b)}, c{kind === "ellpar" || kind === "hyppar" ? "" : "²"} = {kind === "ellpar" || kind === "hyppar" ? fmt(c, 3) : sq(c)}
      </p>
      <p className="mono-line">
        trace in {axis} = {k}: {eq} · <span className="hot">{conic}</span>
      </p>
      <SpaceView R={R} label={`The ${NAMES[kind]} ${EQS[kind]} with its trace in the plane ${axis} = ${k}.`}>
        {(p) => (
          <>
            <path d={p.path([plane(-R, -R), plane(R, -R), plane(R, R), plane(-R, R)], true)} fill="var(--success)" fillOpacity={0.08} stroke="var(--success)" strokeOpacity={0.4} />
            {lines.map((ps, i) => <path key={i} d={p.path(ps)} fill="none" stroke="var(--link)" strokeWidth={1} opacity={0.45} />)}
            {segs.map(([u, v], i) => <path key={`t${i}`} d={p.path([u, v])} stroke="var(--error)" strokeWidth={2.6} strokeLinecap="round" />)}
          </>
        )}
      </SpaceView>
      <Readout>{`Blue: the surface, as a wire mesh inside a box of half-width ${R}. Green: the slicing plane ${axis} = k. Red: the trace, where the plane cuts the surface. Every trace of a quadric is a conic (or a degenerate one: a point, lines, or nothing). Slide k and watch which kind appears: the pattern of traces is how you recognise the surface from its equation.`}</Readout>
    </Viz>
  );
}
