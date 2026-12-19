"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { type C, abs, add, c, expi, mul, scale } from "./cx";

type Signal = "spike" | "wave" | "cosine" | "box";
const N = 8;

function signal(kind: Signal, k: number): C[] {
  return Array.from({ length: N }, (_, j) => {
    if (kind === "spike") return c(j === k ? 1 : 0);
    if (kind === "wave") return expi((2 * Math.PI * j * k) / N);
    if (kind === "cosine") return c(Math.cos((2 * Math.PI * j * k) / N));
    return c(j < Math.max(1, k) ? 1 : 0);
  });
}

/** Strang 5.5, example 5: U = F/√n is unitary, so the energy Σ|x_j|^2 of a signal equals the energy Σ|(Ux)_k|^2 of its frequencies. */
export function FourierEnergy() {
  const [kind, setKind] = useState<Signal>("spike");
  const [k, setK] = useState(0);
  const x = signal(kind, k);
  const y = Array.from({ length: N }, (_, m) =>
    scale(
      x.reduce(
        (s, xj, j) => add(s, mul(expi((2 * Math.PI * j * m) / N), xj)),
        c(0),
      ),
      1 / Math.sqrt(N),
    ),
  );
  const ex = x.reduce((s, v) => s + abs(v) ** 2, 0);
  const ey = y.reduce((s, v) => s + abs(v) ** 2, 0);
  const top = Math.max(1, ...x.map(abs), ...y.map(abs)) * 1.1;

  const bars = (v: C[], name: string, color: string) => (
    <Plot
      xmin={-0.7}
      xmax={N - 0.3}
      ymin={0}
      ymax={top}
      width={300}
      height={200}
      label={name}
    >
      {(s) => (
        <>
          {v.map((z, j) => (
            <rect
              key={j}
              x={s.x(j - 0.35)}
              y={s.y(abs(z))}
              width={s.x(0.7) - s.x(0)}
              height={Math.max(0, s.y(0) - s.y(abs(z)))}
              fill={color}
              opacity={0.8}
            />
          ))}
        </>
      )}
    </Plot>
  );

  return (
    <Viz label="The Fourier matrix keeps energy">
      <Controls>
        <Choice
          label="signal x"
          value={kind}
          onChange={setKind}
          options={[
            { value: "spike", label: "spike at position k" },
            { value: "wave", label: "pure frequency k" },
            { value: "cosine", label: "cosine of frequency k" },
            { value: "box", label: "box of width k" },
          ]}
        />
        <Stepper
          label="k"
          value={k}
          min={0}
          max={N - 1}
          step={1}
          onChange={setK}
        />
      </Controls>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: 12,
        }}
      >
        {bars(x, "|x_j| for j = 0 to 7", "var(--link)")}
        {bars(y, "|(Ux)_m| for m = 0 to 7, where U = F/√8", "var(--success)")}
      </div>
      <Readout>
        Energy of the signal Σ|x_j|² = {fmt(ex)}. Energy of the frequencies
        Σ|(Ux)_m|² = {fmt(ey)}. A spike spreads evenly over all eight
        frequencies, a pure frequency concentrates on one, and a cosine splits
        between two, yet the total never changes, because UᴴU = I.
      </Readout>
    </Viz>
  );
}
