"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";
import { Arrow } from "./VectorSum";
import { grad, levelSegments, niceLevels, segPath, type F2 } from "./surface";

type Key = "circle" | "ellipse" | "offset" | "line";

type Problem = {
  name: string;
  f: F2;
  g: F2;
  /** The constraint curve g = 0, parametrised on [t0, t1]. */
  r: (t: number) => [number, number];
  t0: number;
  t1: number;
  box: [number, number, number, number];
};

const PROBLEMS: Record<Key, Problem> = {
  circle: {
    name: "f = x²y on x² + y² = 4",
    f: (x, y) => x * x * y,
    g: (x, y) => x * x + y * y - 4,
    r: (t) => [2 * Math.cos(t), 2 * Math.sin(t)],
    t0: 0,
    t1: 2 * Math.PI,
    box: [-2.6, 2.6, -2.6, 2.6],
  },
  ellipse: {
    name: "f = xy on x²/4 + y² = 1",
    f: (x, y) => x * y,
    g: (x, y) => (x * x) / 4 + y * y - 1,
    r: (t) => [2 * Math.cos(t), Math.sin(t)],
    t0: 0,
    t1: 2 * Math.PI,
    box: [-2.6, 2.6, -2.6, 2.6],
  },
  offset: {
    name: "f = x² + y² on (x − 1)² + 4y² = 4",
    f: (x, y) => x * x + y * y,
    g: (x, y) => (x - 1) ** 2 + 4 * y * y - 4,
    r: (t) => [1 + 2 * Math.cos(t), Math.sin(t)],
    t0: 0,
    t1: 2 * Math.PI,
    box: [-1.8, 3.4, -2.6, 2.6],
  },
  line: {
    name: "f = x² + y² on x + 2y = 5",
    f: (x, y) => x * x + y * y,
    g: (x, y) => x + 2 * y - 5,
    r: (t) => [1 + (2 * t) / Math.sqrt(5), 2 - t / Math.sqrt(5)],
    t0: -3,
    t1: 3,
    box: [-1, 4, -0.5, 4.5],
  },
};

const N = 144;

/** At a constrained extremum the level curve of f touches the constraint curve, so ∇f is parallel to ∇g. */
export function LagrangeTouch() {
  const [key, setKey] = useState<Key>("circle");
  const [k, setK] = useState(18);
  const P = PROBLEMS[key];
  const [x0, x1, y0, y1] = P.box;
  const T = (j: number) => P.t0 + ((P.t1 - P.t0) * j) / N;
  const t = T(k);
  const [a, b] = P.r(t);
  const [fx, fy] = grad(P.f, a, b);
  const [gx, gy] = grad(P.g, a, b);
  const nf = Math.hypot(fx, fy);
  const ng = Math.hypot(gx, gy);
  const cross = fx * gy - fy * gx;
  const sine = nf > 1e-9 ? cross / (nf * ng) : 0;
  const lambda = (fx * gx + fy * gy) / (ng * ng);
  const crossAt = (tt: number) => {
    const [p, q] = P.r(tt);
    const [u1, u2] = grad(P.f, p, q);
    const [v1, v2] = grad(P.g, p, q);
    return u1 * v2 - u2 * v1;
  };
  const h = (P.t1 - P.t0) / N / 2;
  const parallel = Math.abs(sine) < 1e-3 || crossAt(t - h) * crossAt(t + h) < 0;
  const L = 0.17 * (x1 - x0);
  const along = (tt: number) => {
    const [p, q] = P.r(tt);
    return P.f(p, q);
  };
  let lo = Infinity;
  let hi = -Infinity;
  for (let j = 0; j <= 400; j++) {
    const v = along(P.t0 + ((P.t1 - P.t0) * j) / 400);
    lo = Math.min(lo, v);
    hi = Math.max(hi, v);
  }
  const pad = 0.12 * (hi - lo || 1);
  const levels = niceLevels(P.f, x0, x1, y0, y1, 12);
  const constraint: string[] = [];
  for (let j = 0; j <= 200; j++) {
    const [p, q] = P.r(P.t0 + ((P.t1 - P.t0) * j) / 200);
    constraint.push(`${p},${q}`);
  }
  return (
    <Viz label="Lagrange multipliers: where the level curve touches the constraint">
      <Controls>
        <Choice label="problem" value={key} onChange={(v) => setKey(v as Key)} options={(Object.keys(PROBLEMS) as Key[]).map((q) => ({ value: q, label: PROBLEMS[q].name }))} />
        <Stepper label="position on the constraint" value={k} min={0} max={N} step={1} onChange={setK} format={(j) => `t = ${fmt(T(j), 2)}`} />
      </Controls>
      <p className="mono-line">
        point ({fmt(a)}, {fmt(b)}); f = <span className="hot">{fmt(P.f(a, b))}</span>; ∇f = ⟨{fmt(fx)}, {fmt(fy)}⟩, ∇g = ⟨{fmt(gx)}, {fmt(gy)}⟩; sine of the angle between them = {fmt(sine)}
        {parallel ? `; parallel to within one step, λ ≈ ${fmt(lambda)}` : ""}
      </p>
      <Plot xmin={x0} xmax={x1} ymin={y0} ymax={y1} width={360} height={360} label={`Contour map of ${P.name}, with the constraint curve, the level curve of f through the moving point, and both gradients.`}>
        {(s) => (
          <>
            {levels.map((c) => (
              <path key={c} d={segPath(levelSegments(P.f, x0, x1, y0, y1, c, 90), s)} stroke="var(--link)" strokeWidth={1} opacity={0.45} fill="none" />
            ))}
            <path d={segPath(levelSegments(P.f, x0, x1, y0, y1, P.f(a, b), 140), s)} stroke="var(--link)" strokeWidth={2.4} fill="none" />
            <path d={"M" + constraint.map((pq) => { const [p, q] = pq.split(",").map(Number); return `${s.x(p)},${s.y(q)}`; }).join("L")} stroke="var(--warning, orange)" strokeWidth={3} fill="none" />
            {nf > 1e-9 && <Arrow s={s} x0={a} y0={b} x1={a + (L * fx) / nf} y1={b + (L * fy) / nf} color="var(--error)" />}
            <Arrow s={s} x0={a} y0={b} x1={a + (L * gx) / ng} y1={b + (L * gy) / ng} color="var(--success)" dash="5 3" />
            <circle cx={s.x(a)} cy={s.y(b)} r={5} fill={parallel ? "var(--success)" : "var(--error)"} />
          </>
        )}
      </Plot>
      <Plot xmin={P.t0} xmax={P.t1} ymin={lo - pad} ymax={hi + pad} width={360} height={180} label="The value of f along the constraint curve, against the parameter t.">
        {(s) => (
          <>
            <path d={curve(along, P.t0, P.t1, s, 400)} stroke="var(--warning, orange)" strokeWidth={2} fill="none" />
            <circle cx={s.x(t)} cy={s.y(P.f(a, b))} r={5} fill={parallel ? "var(--success)" : "var(--error)"} />
          </>
        )}
      </Plot>
      <Readout>{`Top: contours of f (blue), the constraint curve g = 0 (orange) and the level curve of f through the point (thick blue). Red arrow: the direction of ∇f. Green dashed arrow: the direction of ∇g, which is always perpendicular to the constraint. Bottom: f along the constraint. Move the point. Where the level curve crosses the constraint, the arrows point different ways and f is still rising or falling along the curve. At every peak and valley of the bottom graph, the level curve only touches the constraint, the two arrows line up (pointing the same way or opposite ways), and the sine of the angle between them is zero: ∇f = λ∇g.`}</Readout>
    </Viz>
  );
}
