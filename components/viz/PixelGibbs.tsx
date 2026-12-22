"use client";

import { useMemo, useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { rng } from "./prob";

const L = 32;

/** Blitzstein and Hwang, chapter 12, exercise 3: a random picture whose neighbouring pixels like to agree, by Gibbs sampling. */
export function PixelGibbs() {
  const [beta, setBeta] = useState(6);
  const [sweeps, setSweeps] = useState(0);
  const grid = useMemo(() => {
    const u = rng(9);
    const y: number[] = Array.from({ length: L * L }, () => (u() < 0.5 ? 1 : 0));
    for (let s = 0; s < sweeps; s++)
      for (let i = 0; i < L; i++)
        for (let j = 0; j < L; j++) {
          const near = [i > 0 ? y[(i - 1) * L + j] : -1, i < L - 1 ? y[(i + 1) * L + j] : -1, j > 0 ? y[i * L + j - 1] : -1, j < L - 1 ? y[i * L + j + 1] : -1];
          const w1 = Math.exp((beta / 5) * near.filter((v) => v === 1).length);
          const w0 = Math.exp((beta / 5) * near.filter((v) => v === 0).length);
          y[i * L + j] = u() < w1 / (w1 + w0) ? 1 : 0;
        }
    return y;
  }, [beta, sweeps]);
  let agree = 0;
  let pairs = 0;
  for (let i = 0; i < L; i++)
    for (let j = 0; j < L; j++) {
      if (i < L - 1) { pairs++; if (grid[i * L + j] === grid[(i + 1) * L + j]) agree++; }
      if (j < L - 1) { pairs++; if (grid[i * L + j] === grid[i * L + j + 1]) agree++; }
    }
  const ones = grid.reduce((s, v) => s + v, 0);
  return (
    <Viz label="pixels that listen to their neighbours">
      <Controls>
        <Stepper label="liking to agree" value={beta} min={-5} max={10} format={(v) => (v / 5).toFixed(1)} onChange={setBeta} />
        <button type="button" className="viz-button" onClick={() => setSweeps(Math.min(400, sweeps + 1))}>
          one sweep
        </button>
        <button type="button" className="viz-button" onClick={() => setSweeps(Math.min(400, sweeps + 50))}>
          fifty sweeps
        </button>
        <button type="button" className="viz-button" onClick={() => setSweeps(0)}>
          back to noise
        </button>
      </Controls>
      <svg viewBox={`0 0 ${L} ${L}`} role="img" aria-label="A grid of black and white pixels" style={{ width: "100%", maxWidth: 320, display: "block", margin: "0 auto", border: "1px solid currentColor" }} shapeRendering="crispEdges">
        {grid.map((v, k) => (v ? <rect key={k} x={k % L} y={Math.floor(k / L)} width={1} height={1} fill="var(--link)" /> : null))}
      </svg>
      <Readout>
        After {sweeps} {sweeps === 1 ? "sweep" : "sweeps"} with β = {(beta / 5).toFixed(1)}: {((100 * agree) / pairs).toFixed(0)} per cent of the neighbouring pairs agree, and {((100 * ones) / (L * L)).toFixed(0)} per cent of the pixels are coloured.
      </Readout>
    </Viz>
  );
}
