"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Stage = "before" | "after";

export function Extraneous({ k: k0 = "2" }: Record<string, string>) {
  const [k, setK] = useState(Number(k0));
  const [stage, setStage] = useState<Stage>("before");
  // Equation √(x + k) = x. Squaring gives x² − x − k = 0.
  const disc = 1 + 4 * k;
  const cands = disc > 0 ? [(1 - Math.sqrt(disc)) / 2, (1 + Math.sqrt(disc)) / 2] : disc === 0 ? [0.5] : [];
  const good = cands.filter((x) => x >= 0 && x + k >= 0);
  const bad = cands.filter((x) => !(x >= 0 && x + k >= 0));

  return (
    <Viz>
      <Controls>
        <Choice<Stage> label="Stage" value={stage} onChange={setStage} options={[{ value: "before", label: "√(x + k) = x" }, { value: "after", label: "After squaring" }]} />
        <Stepper label="k" value={k} min={0} max={12} onChange={setK} />
      </Controls>
      <Plot xmin={-6} xmax={6} ymin={-6} ymax={6} width={420} height={420} label="The curves y = √(x + k), y = −√(x + k) and the line y = x">
        {(s) => (
          <>
            <path d={curve((x) => Math.sqrt(x + k), -k, 6, s)} fill="none" stroke="var(--link)" strokeWidth={2} />
            {stage === "after" ? <path d={curve((x) => -Math.sqrt(x + k), -k, 6, s)} fill="none" stroke="var(--error)" strokeWidth={2} strokeDasharray="6 4" /> : null}
            <line x1={s.x(-6)} y1={s.y(-6)} x2={s.x(6)} y2={s.y(6)} stroke="currentColor" strokeWidth={1.5} />
            {good.map((x) => <circle key={`g${x}`} cx={s.x(x)} cy={s.y(x)} r={6} fill="var(--success)" />)}
            {stage === "after" ? bad.map((x) => <circle key={`b${x}`} cx={s.x(x)} cy={s.y(x)} r={6} fill="var(--error)" />) : null}
          </>
        )}
      </Plot>
      <p className="mono-line">
        {stage === "before" ? `√(x + ${k}) = x` : `x + ${k} = x², so x² − x − ${k} = 0`}
      </p>
      <Readout>
        {stage === "before"
          ? `The blue curve is y = √(x + ${k}) and the line is y = x. They meet ${good.length === 1 ? `once, at x = ${fmt(good[0])}` : "nowhere"}: that is every solution of the original equation.`
          : `Squaring also lets in the red curve y = −√(x + ${k}), because (−√(x + ${k}))² is x + ${k} too. The squared equation has solutions ${cands.map((x) => fmt(x)).join(" and ")}${bad.length ? `, but x = ${bad.map((x) => fmt(x)).join(", ")} lies on the red curve: it is extraneous, a false solution created by squaring.` : "; here none is false."}`}
      </Readout>
    </Viz>
  );
}
