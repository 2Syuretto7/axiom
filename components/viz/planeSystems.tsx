import type { ReactNode } from "react";
import type { Pt } from "./ode";
import { fmt } from "./plot";

export type Scale = { x: (v: number) => number; y: (v: number) => number };

export type PlaneSystem = {
  label: string;
  F: (x: number, y: number, p: number) => Pt;
  /** [xmin, xmax, ymin, ymax]. */
  window: [number, number, number, number];
  formula: (p: number) => string;
  start: Pt;
  startStep?: number;
  param?: { name: string; min: number; max: number; step: number; start: number };
  T?: number;
  steps?: number;
  seeds?: (p: number) => Pt[];
  backward?: boolean;
  equilibria?: (p: number) => Pt[];
  note?: (p: number, start: Pt, path: Pt[]) => string;
  extra?: (p: number, s: Scale) => ReactNode;
};

const ring = (r: number, k: number, phase = 0): Pt[] => Array.from({ length: k }, (_, i) => [r * Math.cos(phase + (2 * Math.PI * i) / k), r * Math.sin(phase + (2 * Math.PI * i) / k)]);

/** Systems drawn by PlaneFlow, keyed by data-system. */
export const SYSTEMS: Record<string, PlaneSystem> = {
  // Arnold section 2.5: the direct product x1′ = x1, x2′ = k x2, a node for k > 0 and a saddle for k < 0.
  product: {
    label: "The direct product x′ = x, y′ = ky",
    F: (x, y, k) => [x, k * y],
    window: [-2, 2, -2, 2],
    formula: (k) => `x′ = x, y′ = ${fmt(k, 2)}y`,
    start: [0.2, 1.5],
    param: { name: "k", min: -2, max: 3, step: 0.25, start: 2 },
    T: 4,
    steps: 400,
    seeds: () => [...ring(1.6, 12, 0.13), ...ring(0.4, 8, 0.3)],
    equilibria: () => [[0, 0]],
    note: (k) =>
      k > 0
        ? `For k > 0 the phase curves are the curves |y| = C|x|^k and the origin is a node${k > 1 ? ", with curves tangent to the x-axis" : k < 1 ? ", with curves tangent to the y-axis" : " whose phase curves are rays"}.`
        : k < 0
          ? "For k < 0 the curves |y| = C|x|^k are hyperbola-like and the origin is a saddle: only the axes lead into or out of it."
          : "For k = 0 every point of the y-axis is an equilibrium, and the phase curves are horizontal rays.",
  },
  // Arnold section 2.5, problem 5: the inverted pendulum x1′ = x2, x2′ = x1.
  inverted: {
    label: "The inverted pendulum x′ = y, y′ = x",
    F: (x, y) => [y, x],
    window: [-2, 2, -2, 2],
    formula: () => "x′ = y, y′ = x",
    start: [1, -0.9],
    T: 4,
    steps: 400,
    seeds: () => ring(1.8, 16, 0.2),
    equilibria: () => [[0, 0]],
    note: (_p, [a, b]) =>
      Math.abs(a + b) < 1e-9
        ? "This start lies on the line y = −x: the pendulum creeps up to the upright position and stops there, as t → ∞."
        : `In the coordinates X = x + y, Y = x − y the system splits as X′ = X, Y′ = −Y, a saddle. Only an initial velocity of exactly −x(0) brings the pendulum to rest upright; here the pendulum ${a + b > 0 ? "falls over forwards" : "falls back"}.`,
  },
  // Arnold section 2.7: the Lotka–Volterra model x′ = x(k − ay), y′ = y(−l + bx), with k = a = l = b = 1.
  lotka: {
    label: "The Lotka–Volterra model",
    F: (x, y) => [x * (1 - y), y * (x - 1)],
    window: [0, 4, 0, 4],
    formula: () => "x′ = x(1 − y), y′ = y(x − 1)",
    start: [2, 1],
    startStep: 0.1,
    T: 12,
    steps: 1200,
    seeds: () => [0.3, 0.55, 0.75, 0.9].map((y) => [1, y] as Pt),
    backward: false,
    equilibria: () => [
      [0, 0],
      [1, 1],
    ],
    note: (_p, [a, b], path) => {
      const H = (x: number, y: number) => x - Math.log(x) + y - Math.log(y);
      const e = path[path.length - 1];
      return a > 0 && b > 0 ? `The quantity x − ln x + y − ln y is ${fmt(H(a, b), 4)} at the start and ${fmt(H(e[0], e[1]), 4)} at the end: it is constant along phase curves, which is why they close up.` : "On the axes one species is absent, and the other grows or dies exponentially.";
    },
  },
  // Arnold section 2.6, problem 3: the pendulum x′ = y, y′ = −sin x, integrated by separating variables.
  pendulum: {
    label: "The pendulum x′ = y, y′ = −sin x",
    F: (x, y) => [y, -Math.sin(x)],
    window: [-7, 7, -3.5, 3.5],
    formula: () => "x′ = y, y′ = −sin x",
    start: [0, 1.5],
    startStep: 0.25,
    T: 12,
    steps: 1200,
    seeds: () => [0.5, 1, 1.5, 1.95, 2.05, 2.5, 3].flatMap((y) => [[0, y] as Pt, [0, -y] as Pt]),
    equilibria: () => [-2, -1, 0, 1, 2].map((k) => [k * Math.PI, 0] as Pt),
    note: (_p, [a, b]) => {
      const E = b * b / 2 - Math.cos(a);
      return `The energy y²/2 − cos x is ${fmt(E, 3)}. ${E < 1 - 1e-9 ? "Below 1 the pendulum swings back and forth: the phase curve is closed." : E > 1 + 1e-9 ? "Above 1 the pendulum goes over the top and keeps rotating." : "At exactly 1 the phase curve is a separatrix, taking infinite time to reach the upright position."}`;
    },
  },
  // Arnold section 2.7, problem 3: in polar coordinates r′ = cr − r³ + r⁵, φ′ = 1.
  cycles: {
    label: "The birth and death of cycles",
    F: (x, y, c) => {
      const r2 = x * x + y * y;
      const g = c - r2 + r2 * r2;
      return [g * x - y, g * y + x];
    },
    window: [-1.3, 1.3, -1.3, 1.3],
    formula: (c) => `r′ = ${fmt(c, 3)}r − r³ + r⁵, φ′ = 1`,
    start: [0.05, 0],
    startStep: 0.05,
    param: { name: "c", min: -0.05, max: 0.3, step: 0.01, start: 0.1 },
    T: 40,
    steps: 2000,
    seeds: () => [],
    equilibria: () => [[0, 0]],
    extra: (c, s) => {
      const d = 1 - 4 * c;
      if (d < 0) return null;
      const rs = [(1 - Math.sqrt(d)) / 2, (1 + Math.sqrt(d)) / 2].filter((r2) => r2 > 0).map(Math.sqrt);
      return rs.map((r, i) => (
        <circle key={`cyc${i}`} cx={s.x(0)} cy={s.y(0)} r={s.x(r) - s.x(0)} fill="none" stroke={i === 0 && c > 0 ? "var(--link)" : "var(--error)"} strokeWidth={1.6} strokeDasharray={i === 0 && c > 0 ? undefined : "5 4"} />
      ));
    },
    note: (c) => {
      const d = 1 - 4 * c;
      if (c <= 0) return "For c ≤ 0 the origin is stable and is surrounded by one unstable cycle (dashed), r² = (1 + √(1 − 4c))/2.";
      if (d < 0) return "For c > 1/4 there are no cycles: every phase curve except the origin spirals out to infinity.";
      return `For 0 < c < 1/4 the origin is unstable and a stable cycle of radius ${fmt(Math.sqrt((1 - Math.sqrt(d)) / 2), 3)}, about √c, surrounds it, inside an unstable cycle of radius ${fmt(Math.sqrt((1 + Math.sqrt(d)) / 2), 3)}. At c = 1/4 they merge and vanish.`;
    },
  },
  // Arnold section 5.3, problem 2: x1′ = x2 + x1(1 − r²), x2′ = −x1 + x2(1 − r²), solved in polar coordinates.
  polar: {
    label: "A limit cycle found in polar coordinates",
    F: (x, y) => {
      const g = 1 - x * x - y * y;
      return [y + x * g, -x + y * g];
    },
    window: [-2, 2, -2, 2],
    formula: () => "x′ = y + x(1 − x² − y²), y′ = −x + y(1 − x² − y²)",
    start: [0.1, 0],
    startStep: 0.1,
    T: 10,
    steps: 1000,
    seeds: () => [...ring(1.9, 6), ...ring(0.3, 4, 0.5)],
    backward: false,
    equilibria: () => [[0, 0]],
    note: () => "In polar coordinates the system is r′ = r(1 − r²), φ′ = −1: a flow on the line for r times a uniform rotation. Every phase curve except the origin winds onto the circle r = 1, clockwise.",
  },
};
