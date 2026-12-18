"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";
import { FNS, sum } from "./calc";

const NS = [1, 2, 4, 8, 16, 32, 64, 128];
type Rule = "left" | "right" | "mid";

/** Rectangles under a curve: choose how many and where their heights are taken, and compare with the exact area. */
export function Riemann({ fn = "sq1", choices }: Record<string, string>) {
  const keys = (choices ?? fn).split(" ").filter((k) => FNS[k]);
  const [key, setKey] = useState(keys[0] ?? "sq1");
  const [ni, setNi] = useState(2);
  const [rule, setRule] = useState<Rule>("left");
  const F = FNS[key];
  const n = NS[ni];
  const dx = (F.b - F.a) / n;
  const S = sum(F.f, F.a, F.b, n, rule);
  const pad = (F.b - F.a) * 0.08;
  return (
    <Viz label="rectangles under a curve">
      {keys.length > 1 ? (
        <Controls>
          <Choice label="Function" value={key} onChange={setKey} options={keys.map((k) => ({ value: k, label: `f(x) = ${FNS[k].name}` }))} />
        </Controls>
      ) : null}
      <Controls>
        <Stepper label="rectangles" value={ni} min={0} max={NS.length - 1} onChange={setNi} format={(i) => String(NS[i])} />
        <Choice
          label="Height from"
          value={rule}
          onChange={setRule}
          options={[
            { value: "left", label: "Left ends" },
            { value: "mid", label: "Midpoints" },
            { value: "right", label: "Right ends" },
          ]}
        />
      </Controls>
      <p className="mono-line">
        f(x) = {F.name} on [{fmt(F.a)}, {fmt(F.b)}] · Δx = {fmt(dx, 4)}
      </p>
      <Plot xmin={F.a - pad} xmax={F.b + pad} ymin={F.ymin} ymax={F.ymax} width={480} height={340} label={`${n} rectangles under y = ${F.name} on [${fmt(F.a)}, ${fmt(F.b)}], heights from ${rule} points. Total ${fmt(S, 5)}.`}>
        {(s) => (
          <>
            {Array.from({ length: n }, (_, i) => {
              const x0 = F.a + i * dx;
              const xs = rule === "left" ? x0 : rule === "right" ? x0 + dx : x0 + dx / 2;
              const h = F.f(xs);
              const top = Math.max(h, 0);
              const bot = Math.min(h, 0);
              return (
                <rect
                  key={i}
                  x={s.x(x0)}
                  y={s.y(top)}
                  width={Math.max(0.5, s.x(x0 + dx) - s.x(x0))}
                  height={Math.max(0, s.y(bot) - s.y(top))}
                  fill={h >= 0 ? "var(--link)" : "var(--error)"}
                  opacity={0.25}
                  stroke={h >= 0 ? "var(--link)" : "var(--error)"}
                  strokeWidth={n > 32 ? 0 : 1}
                />
              );
            })}
            <path d={curve(F.f, F.a - pad, F.b + pad, s, 500)} fill="none" stroke="currentColor" strokeWidth={2.2} />
          </>
        )}
      </Plot>
      <Readout>
        {`Sum of the ${n} rectangle${n === 1 ? "" : "s"}: ${fmt(S, 5)}.`}
        {F.exact !== undefined ? ` Exact area: ${F.exactText} ≈ ${fmt(F.exact, 5)}. Error: ${fmt(S - F.exact, 5)}.` : ""}
        {F.ymin < 0 && F.f(F.a + dx / 2) * F.f(F.b - dx / 2) <= 0 ? " Rectangles below the axis (red) count as negative." : ""}
      </Readout>
    </Viz>
  );
}
