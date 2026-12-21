"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "cosine" | "logistic" | "quadratic";

/** Strogatz section 10.1 and Hirsch, Smale and Devaney sections 15.1 and 15.2: cobwebs for three one-dimensional maps. A fixed point x* = f(x*) attracts when |f′(x*)| &lt; 1 and repels when |f′(x*)| &gt; 1. The cosine map has a single attracting fixed point (the Dottie number 0.739…); the logistic map rx(1 − x) has the exchange bifurcation at r = 1 and the period-doubling bifurcation at r = 3; the quadratic family x² + c has its saddle–node at c = ¼ and a period doubling at c = −¾. */
export function MapCobweb({ map = "logistic" }: Record<string, string>) {
  const [key, setKey] = useState<Key>(["cosine", "logistic", "quadratic"].includes(map) ? (map as Key) : "logistic");
  const [p, setP] = useState(key === "quadratic" ? -10 : 28);
  const [s, setS] = useState(2);
  let f: (x: number) => number;
  let df: (x: number) => number;
  let box: [number, number];
  let fixed: number[] = [];
  let label: string;
  let x0: number;
  if (key === "cosine") {
    f = Math.cos;
    df = (x) => -Math.sin(x);
    box = [-0.2, 1.6];
    let x = 0.7;
    for (let i = 0; i < 60; i++) x = Math.cos(x);
    fixed = [x];
    label = "x ↦ cos x";
    x0 = s / 2;
  } else if (key === "logistic") {
    const r = p / 10;
    f = (x) => r * x * (1 - x);
    df = (x) => r * (1 - 2 * x);
    box = [0, 1];
    fixed = r > 1 ? [0, 1 - 1 / r] : [0];
    label = `x ↦ ${fmt(r, 1)}x(1 − x)`;
    x0 = s / 10;
  } else {
    const c = p / 20;
    f = (x) => x * x + c;
    df = (x) => 2 * x;
    box = [-2, 2];
    const d = 1 - 4 * c;
    fixed = d > 1e-12 ? [(1 - Math.sqrt(d)) / 2, (1 + Math.sqrt(d)) / 2] : Math.abs(d) <= 1e-12 ? [0.5] : [];
    label = `x ↦ x² ${c < 0 ? "−" : "+"} ${fmt(Math.abs(c), 2)}`;
    x0 = s / 10 - 1;
  }
  const web: [number, number][] = [[x0, box[0]]];
  let x = x0;
  const orbit: number[] = [x0];
  for (let i = 0; i < 60; i++) {
    const y = f(x);
    if (!Number.isFinite(y) || Math.abs(y) > 50) break;
    web.push([x, y], [y, y]);
    x = y;
    orbit.push(x);
  }
  const tail = orbit.slice(-4).map((v) => fmt(v, 4)).join(", ");
  const escaped = orbit.length < 61;
  const kinds = fixed.map((q) => {
    const m = df(q);
    const kind = Math.abs(m) < 1 - 1e-9 ? "attracting" : Math.abs(m) > 1 + 1e-9 ? "repelling" : "neutral";
    return `x* = ${fmt(q, 4)} with f′(x*) = ${fmt(m, 3)}, ${kind}`;
  });
  return (
    <Viz label="Cobwebs and fixed points">
      <Controls>
        <Choice
          label="map"
          options={[
            { value: "cosine", label: "cos x" },
            { value: "logistic", label: "rx(1 − x)" },
            { value: "quadratic", label: "x² + c" },
          ]}
          value={key}
          onChange={(v) => {
            setKey(v);
            setP(v === "quadratic" ? -10 : 28);
            setS(2);
          }}
        />
        {key === "logistic" && <Stepper label="r" value={p} min={5} max={40} onChange={setP} format={(v) => fmt(v / 10, 1)} />}
        {key === "quadratic" && <Stepper label="c" value={p} min={-40} max={8} onChange={setP} format={(v) => fmt(v / 20, 2)} />}
        <Stepper label="start x₀" value={s} min={key === "cosine" ? 0 : 1} max={key === "cosine" ? 3 : key === "logistic" ? 9 : 19} onChange={setS} format={(v) => fmt(key === "cosine" ? v / 2 : key === "logistic" ? v / 10 : v / 10 - 1, 2)} />
      </Controls>
      <Plot xmin={box[0]} xmax={box[1]} ymin={box[0]} ymax={box[1]} width={400} height={400} label={`The graph of ${label}, the diagonal, and the cobweb of the orbit of ${fmt(x0, 2)}.`}>
        {(sc) => (
          <>
            <line x1={sc.x(box[0])} y1={sc.y(box[0])} x2={sc.x(box[1])} y2={sc.y(box[1])} stroke="currentColor" strokeOpacity={0.4} />
            <path d={curve(f, box[0], box[1], sc, 300)} fill="none" stroke="var(--link)" strokeWidth={1.8} />
            <polyline points={web.map(([a, b]) => `${sc.x(a).toFixed(1)},${sc.y(b).toFixed(1)}`).join(" ")} fill="none" stroke="var(--error)" strokeWidth={1} />
            {fixed.map((q) => (
              <circle key={q} cx={sc.x(q)} cy={sc.y(q)} r={3.5} fill="currentColor" />
            ))}
          </>
        )}
      </Plot>
      <Readout>
        {label}. {kinds.length ? `Fixed points: ${kinds.join("; ")}.` : "There are no fixed points: the graph lies above the diagonal."}{" "}
        {escaped ? "The orbit escapes to infinity." : `After 60 steps the orbit is at ${tail}.`}
      </Readout>
    </Viz>
  );
}
