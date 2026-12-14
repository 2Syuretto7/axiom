"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

const fmt = (x: number) => (Number.isInteger(x) ? String(x) : x.toFixed(2));

export function PercentGrid({ p: p0 = "20" }: Record<string, string>) {
  const [p, setP] = useState(Number(p0));
  const up = 100 * (1 + p / 100);
  const back = up * (1 - p / 100);

  return (
    <Viz>
      <Controls>
        <Stepper label="Percent" value={p} min={0} max={100} step={5} onChange={setP} />
      </Controls>
      <div className="viz-grid" style={{ gridTemplateColumns: "repeat(10, 14px)" }} role="img" aria-label={`${p} squares out of 100 shaded`}>
        {Array.from({ length: 100 }, (_, i) => (
          <span key={i} className={`viz-cell ${i < p ? "mark" : ""}`} />
        ))}
      </div>
      <p className="mono-line">
        {p}% = {p}/100 = {fmt(p / 100)}
      </p>
      <p className="mono-line">
        100 → up {p}% → <span>{fmt(up)}</span> → down {p}% → <span className="hot">{fmt(back)}</span>
      </p>
      <Readout>
        {p === 0
          ? "Choose a percentage."
          : `Going up ${p}% and then down ${p}% does not bring you back to 100: you end at ${fmt(back)}, a loss of ${fmt(100 - back)}. The second ${p}% is taken from a bigger number.`}
      </Readout>
    </Viz>
  );
}
