"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { type Pt, classify, pts, rk2 } from "./ode";

type Family = { label: string; F: (a: number) => (p: Pt) => Pt; eq: (a: number) => Pt[]; text: string; note: string };

const FAMILIES: Record<string, Family> = {
  saddleNode: {
    label: "saddle-node",
    F: (a) => ([x, y]) => [x * x + a, -y],
    eq: (a) => (a < 0 ? [[-Math.sqrt(-a), 0], [Math.sqrt(-a), 0]] : a === 0 ? [[0, 0]] : []),
    text: "x′ = x² + a, y′ = −y",
    note: "For a < 0 a sink and a saddle sit at x = ±√(−a); they move together, merge at a = 0 into a nonhyperbolic equilibrium, and disappear for a > 0, leaving every solution to drift right.",
  },
  pitchfork: {
    label: "pitchfork",
    F: (a) => ([x, y]) => [a * x - x * x * x, -y],
    eq: (a) => (a > 0 ? [[0, 0], [-Math.sqrt(a), 0], [Math.sqrt(a), 0]] : [[0, 0]]),
    text: "x′ = ax − x³, y′ = −y",
    note: "For a < 0 the origin is the only equilibrium, a sink. As a passes 0 it turns into a saddle and throws off two new sinks at x = ±√a.",
  },
  hirsch: {
    label: "x′ = x² + y",
    F: (a) => ([x, y]) => [x * x + y, x - y + a],
    eq: (a) => {
      const D = 1 - 4 * a;
      if (D < 0) return [];
      const r = [(-1 + Math.sqrt(D)) / 2, (-1 - Math.sqrt(D)) / 2];
      return (D === 0 ? [r[0]] : r).map((x): Pt => [x, -x * x]);
    },
    text: "x′ = x² + y, y′ = x − y + a",
    note: "The equilibria lie where the parabola y = −x² meets the line y = x + a. For a < 1/4 there are two, a saddle and a sink or source; at a = 1/4 the line touches the parabola and they merge in a saddle-node bifurcation.",
  },
  hopf: {
    label: "Hopf",
    F: (a) => ([x, y]) => [a * x - y - x * (x * x + y * y), x + a * y - y * (x * x + y * y)],
    eq: () => [[0, 0]],
    text: "x′ = ax − y − x(x² + y²), y′ = x + ay − y(x² + y²)",
    note: "In polar coordinates r′ = ar − r³, θ′ = 1. For a < 0 the origin is a spiral sink; as a passes 0 it becomes a spiral source and an attracting closed orbit of radius √a is born from it. No equilibria appear or disappear.",
  },
  circle: {
    label: "on a circle",
    F: (a) => ([x, y]) => {
      const r = Math.hypot(x, y);
      if (r < 1e-12) return [0, 0];
      const th = Math.atan2(y, x);
      const dr = r - r * r * r;
      const dth = Math.sin(th) ** 2 + a;
      return [dr * Math.cos(th) - r * dth * Math.sin(th), dr * Math.sin(th) + r * dth * Math.cos(th)];
    },
    eq: (a) => {
      const out: Pt[] = [[0, 0]];
      if (a > 0 || a < -1) return out;
      const t = Math.asin(Math.sqrt(-a));
      const angles = a === 0 ? [0, Math.PI] : a === -1 ? [Math.PI / 2, -Math.PI / 2] : [t, -t, Math.PI + t, Math.PI - t];
      return out.concat(angles.map((th): Pt => [Math.cos(th), Math.sin(th)]));
    },
    text: "r′ = r − r³, θ′ = sin²θ + a",
    note: "Every solution off the origin tends to the unit circle. For −1 < a < 0 there are two sinks and two saddles on it; at a = 0 they merge in pairs, two saddle-node bifurcations at once, and for a > 0 the circle becomes a closed orbit that attracts everything: a local event with a global effect.",
  },
};

/** Hirsch, Smale and Devaney section 8.5: bifurcations of equilibria in the plane. As the parameter a varies, equilibria can appear, disappear or split, and the phase portrait changes its type. Filled dots are sinks, open dots the other equilibria. */
export function PlaneBifurcation({ family = "saddleNode" }: Record<string, string>) {
  const [key, setKey] = useState(FAMILIES[family] ? family : "saddleNode");
  const Fm = FAMILIES[key];
  const [k, setK] = useState(-10);
  const a = k / 20;
  const F = Fm.F(a);
  const eq = Fm.eq(a);
  const W = 2;
  const seeds: Pt[] = [];
  for (let i = 0; i <= 6; i++) {
    const x = -W + (2 * W * i) / 6;
    seeds.push([x, W], [x, -W]);
  }
  for (let j = 1; j < 4; j++) seeds.push([-W, -W + (2 * W * j) / 4], [W, -W + (2 * W * j) / 4]);
  const inside = ([x, y]: Pt) => Math.abs(x) <= W && Math.abs(y) <= W;
  // The field on a circle is not differentiable at the origin, where every ray is repelled: call it a source directly.
  const kind = (p: Pt) => (key === "circle" && Math.hypot(p[0], p[1]) < 1e-9 ? "source" : classify(F, p));
  const curves = seeds.flatMap((p) => [rk2(F, p, 0.02, 500, 20).filter(inside), rk2(F, p, -0.02, 300, 20).filter(inside)]);
  return (
    <Viz label="Bifurcations of equilibria in the plane">
      <Controls>
        <Choice label="family" options={Object.entries(FAMILIES).map(([value, v]) => ({ value, label: v.label }))} value={key} onChange={setKey} />
        <Stepper label="a" value={k} min={-20} max={20} onChange={setK} format={(v) => fmt(v / 20, 2)} />
      </Controls>
      <Plot xmin={-W} xmax={W} ymin={-W} ymax={W} width={360} height={360} label={`Phase portrait of ${Fm.text} at a = ${fmt(a, 2)}.`}>
        {(s) => (
          <>
            {curves.map((c, i) => (
              <polyline key={i} points={pts(c, s)} fill="none" stroke="var(--link)" strokeOpacity={0.8} />
            ))}
            {eq.filter(inside).map((p, i) => (
              <circle key={`e${i}`} cx={s.x(p[0])} cy={s.y(p[1])} r={4.5} fill={kind(p).includes("sink") ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.5} />
            ))}
          </>
        )}
      </Plot>
      <Readout>
        {Fm.text} at a = {fmt(a, 2)}:{" "}
        {eq.length ? eq.map((p) => `(${fmt(p[0], 3)}, ${fmt(p[1], 3)}) ${kind(p)}`).join("; ") : "no equilibria"}. {Fm.note}
      </Readout>
    </Viz>
  );
}
