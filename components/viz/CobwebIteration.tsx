"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "root" | "nested" | "cf";
const G: Record<Key, { name: string; g: (x: number) => number; a1: number; limit: number; note: string }> = {
  root: { name: "aₙ₊₁ = √(2aₙ)", g: (x) => Math.sqrt(2 * x), a1: Math.SQRT2, limit: 2, note: "increasing and bounded by 2, so it converges; the limit l satisfies l = √(2l), so l = 2" },
  nested: { name: "aₙ₊₁ = √(2 + aₙ)", g: (x) => Math.sqrt(2 + x), a1: Math.SQRT2, limit: 2, note: "increasing and bounded by 2; the limit satisfies l² = 2 + l, so l = 2" },
  cf: { name: "aₙ₊₁ = 1 + 1/(1 + aₙ)", g: (x) => 1 + 1 / (1 + x), a1: 1, limit: Math.SQRT2, note: "not monotone: it zigzags, but the even and odd terms are each monotone and both tend to √2" },
};

/** A recursively defined sequence drawn as a cobweb: up to y = g(x), across to y = x, repeat. */
export function CobwebIteration() {
  const [key, setKey] = useState<Key>("root");
  const [n, setN] = useState(4);
  const { name, g, a1, limit, note } = G[key];
  const a: number[] = [a1];
  for (let i = 1; i < n; i++) a.push(g(a[i - 1]));
  const pts: [number, number][] = [[a[0], a[0]]];
  for (let i = 0; i < n - 1; i++) {
    pts.push([a[i], a[i + 1]], [a[i + 1], a[i + 1]]);
  }
  return (
    <Viz label="Cobweb picture of a recursive sequence">
      <Controls>
        <Choice label="sequence" value={key} onChange={setKey} options={(Object.keys(G) as Key[]).map((k) => ({ value: k, label: G[k].name }))} />
        <Stepper label="terms" value={n} min={1} max={20} onChange={setN} />
      </Controls>
      <Plot xmin={0.8} xmax={2.3} ymin={0.8} ymax={2.3} width={360} height={360} label={`The graph of y = g(x) for ${name}, the diagonal y = x, and the cobweb path through the first ${n} terms.`}>
        {(s) => (
          <>
            <path d={curve((x) => x, 0.8, 2.3, s, 2)} fill="none" stroke="currentColor" opacity={0.5} />
            <path d={curve(g, 0.8, 2.3, s, 200)} fill="none" stroke="currentColor" strokeWidth={2} />
            <path d={pts.map(([x, y], i) => `${i ? "L" : "M"} ${s.x(x)} ${s.y(y)}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={1.5} />
            {a.map((v, i) => (
              <circle key={i} cx={s.x(v)} cy={s.y(v)} r={3} fill="var(--success)" />
            ))}
          </>
        )}
      </Plot>
      <p className="mono-line">
        a_{n} = {fmt(a[n - 1], 10)} · limit {fmt(limit, 10)} · gap {Math.abs(a[n - 1] - limit).toExponential(2)}
      </p>
      <Readout>{`For ${name} the sequence is ${note}. In the picture the terms are the green points on the diagonal, and the limit is where the graph of g crosses the diagonal.`}</Readout>
    </Viz>
  );
}
