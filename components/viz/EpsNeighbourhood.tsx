"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Key = "closed" | "open";

/** Munkres section 4, Theorem 4.6 and exercise 4.2: a compact set X inside an open set U has an ε-neighbourhood inside U; the open segment (−1, 1) × 0 inside the unit disc has none. Uses the sup metric, so the neighbourhood of a segment is a rectangle. */
export function EpsNeighbourhood() {
  const [key, setKey] = useState<Key>("closed");
  const [e100, setE100] = useState(30);
  const eps = e100 / 100;
  const half = key === "closed" ? 0.7 : 1;
  // The ε-neighbourhood in the sup metric is (−half − ε, half + ε) × (−ε, ε). It lies in the disc when its corner does.
  const corner = Math.hypot(half + eps, eps);
  const inside = corner <= 1;
  // Largest ε that works for the closed segment: solve (h + e)^2 + e^2 = 1.
  const h = 0.7;
  const best = (-h + Math.sqrt(2 - h * h)) / 2;
  const ts = Array.from({ length: 181 }, (_, i) => (i * Math.PI) / 90);
  return (
    <Viz label="The ε-neighbourhood theorem">
      <Controls>
        <Choice
          label="X"
          value={key}
          onChange={setKey}
          options={[
            { value: "closed", label: "X = [−0.7, 0.7] × 0 (compact)" },
            { value: "open", label: "X = (−1, 1) × 0 (not compact)" },
          ]}
        />
        <Stepper label="ε" value={e100} min={1} max={60} onChange={setE100} format={(v) => fmt(v / 100, 2)} />
      </Controls>
      <Plot xmin={-1.6} xmax={1.6} ymin={-1.2} ymax={1.2} width={420} height={320} label={`The open unit disc U, the set X and its ε-neighbourhood for ε = ${fmt(eps, 2)}.`}>
        {(s) => (
          <>
            <polygon points={ts.map((t) => `${s.x(Math.cos(t))},${s.y(Math.sin(t))}`).join(" ")} fill="none" stroke="currentColor" strokeDasharray="5 4" />
            <rect x={s.x(-half - eps)} y={s.y(eps)} width={s.x(half + eps) - s.x(-half - eps)} height={s.y(-eps) - s.y(eps)} fill={inside ? "var(--link)" : "var(--error)"} opacity={0.25} />
            <line x1={s.x(-half)} y1={s.y(0)} x2={s.x(half)} y2={s.y(0)} stroke="currentColor" strokeWidth={2.5} />
          </>
        )}
      </Plot>
      <Readout>
        {key === "closed"
          ? `The neighbourhood ${inside ? "lies inside" : "pokes out of"} the disc. For this compact X every ε up to about ${fmt(best, 3)} works, as Theorem 4.6 promises.`
          : `The neighbourhood pokes out of the disc for every ε > 0, because X comes arbitrarily close to the boundary of U at its missing endpoints. This is exercise 4.2: without compactness the theorem fails.`}
      </Readout>
    </Viz>
  );
}
