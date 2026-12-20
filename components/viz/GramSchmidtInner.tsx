"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { Arrow } from "./VectorSum";

const PRODUCTS = {
  euclid: { label: "Euclidean ⟨x, y⟩ = x₁y₁ + x₂y₂", G: [[1, 0], [0, 1]] },
  weighted: { label: "weighted x₁y₁ + 4x₂y₂", G: [[1, 0], [0, 4]] },
  gram: { label: "x₁y₁ − x₁y₂ − x₂y₁ + 4x₂y₂", G: [[1, -1], [-1, 4]] },
} as const;
type Key = keyof typeof PRODUCTS;

/** Axler 6.32 and Hoffman and Kunze 8.2: the Gram–Schmidt procedure in the plane, for the Euclidean inner product and for two others given by Gram matrices, so that "orthogonal" visibly depends on the inner product. */
export function GramSchmidtInner() {
  const [key, setKey] = useState<Key>("euclid");
  const [ax, setAx] = useState(2);
  const [ay, setAy] = useState(1);
  const [bx, setBx] = useState(1);
  const [by, setBy] = useState(2);
  const G = PRODUCTS[key].G;
  const ip = (u: number[], v: number[]) =>
    v[0] * (G[0][0] * u[0] + G[0][1] * u[1]) + v[1] * (G[1][0] * u[0] + G[1][1] * u[1]);
  const R = 4;

  const v1 = [ax, ay];
  const v2 = [bx, by];
  const n1 = Math.sqrt(ip(v1, v1));
  const dependent = Math.abs(ax * by - ay * bx) < 1e-12;
  const zero = n1 < 1e-12;
  const e1 = zero ? [0, 0] : [v1[0] / n1, v1[1] / n1];
  const c = ip(v2, e1);
  const proj = [c * e1[0], c * e1[1]];
  const f2 = [v2[0] - proj[0], v2[1] - proj[1]];
  const n2 = Math.sqrt(Math.max(ip(f2, f2), 0));
  const e2 = n2 < 1e-12 ? [0, 0] : [f2[0] / n2, f2[1] / n2];

  return (
    <Viz label="The Gram–Schmidt procedure in the plane">
      <Controls>
        <Choice label="inner product" options={(Object.keys(PRODUCTS) as Key[]).map((x) => ({ value: x, label: PRODUCTS[x].label }))} value={key} onChange={setKey} />
      </Controls>
      <Controls>
        <Stepper label="v₁ x" value={ax} min={-3} max={3} onChange={setAx} />
        <Stepper label="v₁ y" value={ay} min={-3} max={3} onChange={setAy} />
        <Stepper label="v₂ x" value={bx} min={-3} max={3} onChange={setBx} />
        <Stepper label="v₂ y" value={by} min={-3} max={3} onChange={setBy} />
      </Controls>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot xmin={-R} xmax={R} ymin={-R} ymax={R} width={380} height={380} label="v1, v2, the projection of v2 onto e1, and the orthonormal vectors e1, e2">
          {(sc) => (
            <>
              <Arrow s={sc} x0={0} y0={0} x1={v1[0]} y1={v1[1]} color="currentColor" width={1.6} dash="4 3" />
              <Arrow s={sc} x0={0} y0={0} x1={v2[0]} y1={v2[1]} color="currentColor" width={1.6} dash="4 3" />
              {!zero && !dependent && (
                <>
                  <Arrow s={sc} x0={0} y0={0} x1={proj[0]} y1={proj[1]} color="var(--ink-faint)" width={2} />
                  <Arrow s={sc} x0={proj[0]} y0={proj[1]} x1={v2[0]} y1={v2[1]} color="var(--success)" width={2} />
                  <Arrow s={sc} x0={0} y0={0} x1={e2[0]} y1={e2[1]} color="var(--error)" width={3} />
                </>
              )}
              {!zero && <Arrow s={sc} x0={0} y0={0} x1={e1[0]} y1={e1[1]} color="var(--link)" width={3} />}
            </>
          )}
        </Plot>
      </div>
      <Readout>
        {zero ? (
          <>v₁ = 0 cannot be normalised. Gram–Schmidt needs a linearly independent list.</>
        ) : dependent ? (
          <>
            v₂ is a multiple of v₁, so v₂ − ⟨v₂, e₁⟩e₁ = 0 and the procedure stops: this is how Gram–Schmidt detects linear dependence (Axler 6B, exercise 13).
          </>
        ) : (
          <>
            Step 1: e₁ = v₁/‖v₁‖ = ({fmt(e1[0])}, {fmt(e1[1])}) (blue), with ‖v₁‖ = {fmt(n1)}. Step 2: subtract the component ⟨v₂, e₁⟩e₁ = {fmt(c)}e₁ (orange) to get f₂ = ({fmt(f2[0])}, {fmt(f2[1])}) (green), which is orthogonal to e₁ in this inner product. Then e₂ = f₂/‖f₂‖ = ({fmt(e2[0])}, {fmt(e2[1])}) (red).{" "}
            {key === "euclid"
              ? "Here e₁ and e₂ look perpendicular."
              : `Check: ⟨e₁, e₂⟩ = ${fmt(ip(e1, e2))} and ⟨e₂, e₂⟩ = ${fmt(ip(e2, e2))}, but on the screen (which shows the Euclidean picture) e₁ and e₂ need not look perpendicular or of length one.`}
          </>
        )}
      </Readout>
    </Viz>
  );
}
