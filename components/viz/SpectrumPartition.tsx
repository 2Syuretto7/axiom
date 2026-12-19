"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

type A = "sqrt2" | "phi" | "e" | "pi" | "r32" | "r53";

const ALPHAS: Record<A, { label: string; v: number; rational: boolean }> = {
  sqrt2: { label: "√2", v: Math.SQRT2, rational: false },
  phi: { label: "φ", v: (1 + Math.sqrt(5)) / 2, rational: false },
  e: { label: "e", v: Math.E, rational: false },
  pi: { label: "π", v: Math.PI, rational: false },
  r32: { label: "3/2", v: 1.5, rational: true },
  r53: { label: "5/3", v: 5 / 3, rational: true },
};

/** Spec(α) and Spec(β) with 1/α + 1/β = 1: a partition of the positive integers exactly when α is irrational. */
export function SpectrumPartition() {
  const [a, setA] = useState<A>("sqrt2");
  const [n, setN] = useState(40);
  const alpha = ALPHAS[a].v;
  const beta = alpha / (alpha - 1);
  const spec = (x: number) => {
    const out: number[] = [];
    // tiny tolerance so rational multiples like 3·(5/3) floor correctly
    for (let k = 1; Math.floor(k * x + 1e-9) <= n; k++) out.push(Math.floor(k * x + 1e-9));
    return out;
  };
  const sa = spec(alpha);
  const sb = spec(beta);
  const cells = Array.from({ length: n }, (_, i) => i + 1);
  const ca = (m: number) => sa.filter((v) => v === m).length;
  const cb = (m: number) => sb.filter((v) => v === m).length;
  const missing = cells.filter((m) => ca(m) + cb(m) === 0);
  const twice = cells.filter((m) => ca(m) + cb(m) > 1);
  return (
    <Viz label="spectra of α and β">
      <Controls>
        <Choice label="α" value={a} onChange={setA} options={(Object.keys(ALPHAS) as A[]).map((k) => ({ value: k, label: ALPHAS[k].label }))} />
        <Stepper label="up to n" value={n} min={10} max={80} step={5} onChange={setN} />
      </Controls>
      <p className="mono-line">
        Spec(α), α = {alpha.toFixed(4)}: {sa.join(", ")}
      </p>
      <p className="mono-line">
        Spec(β), β = α/(α − 1) = {beta.toFixed(4)}: {sb.join(", ")}
      </p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 3, justifyContent: "center" }}>
        {cells.map((m) => {
          const k = ca(m) + cb(m);
          const tag = ca(m) && cb(m) ? "both" : ca(m) ? "α" : cb(m) ? "β" : "none";
          return (
            <span
              key={m}
              className="viz-cell"
              style={{
                minWidth: 30,
                textAlign: "center",
                border: "1px solid currentColor",
                opacity: k === 0 ? 0.35 : 1,
                background: tag === "α" ? "color-mix(in oklch, var(--link) 25%, transparent)" : tag === "both" ? "color-mix(in oklch, var(--error) 30%, transparent)" : undefined,
              }}
              title={tag}
            >
              {m}
            </span>
          );
        })}
      </div>
      <Readout>
        {`Shaded cells are in Spec(α), plain ones in Spec(β). Since 1/α + 1/β = 1, ${
          ALPHAS[a].rational
            ? `but α is rational, the spectra fail to partition: missed ${missing.join(", ") || "none"}; hit twice ${twice.join(", ") || "none"}.`
            : `and α is irrational, every integer from 1 to ${n} appears in exactly one spectrum (missed: ${missing.length}, hit twice: ${twice.length}).`
        }`}
      </Readout>
    </Viz>
  );
}
