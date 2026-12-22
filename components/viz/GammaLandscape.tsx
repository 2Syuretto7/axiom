"use client";

import { useState } from "react";
import { Arrow, type C, c, Paint, shade, show, times } from "./complex";
import { Dot, Handle, Seg, Stage } from "./geo";
import { Choice, Controls, Readout, Viz } from "./parts";
import { gammaC, recipGamma } from "./special";

/** Phase portrait of Γ with a movable point and its translates. */
export function GammaLandscape() {
  const [p, setP] = useState<C>(c(-1.5, 0.8));
  const [k, setK] = useState<"gamma" | "recip">("gamma");
  const steps = Math.max(0, Math.ceil(-p.x + 0.001));
  const chain = Array.from({ length: steps + 1 }, (_, j) => c(p.x + j, p.y));
  let prod = c(1);
  for (let j = 0; j < steps; j++) prod = times(prod, chain[j]);
  return (
    <Viz label="the landscape of gamma">
      <Controls>
        <Choice label="colours show" options={[{ value: "gamma", label: "Γ" }, { value: "recip", label: "1/Γ" }]} value={k} onChange={setK} />
      </Controls>
      <Stage xmin={-5} xmax={5} ymin={-3} ymax={3} width={620} label="Colour portrait of the gamma function" grid={false} axes>
        {(s) => (
          <>
            <Paint s={s} at={(z) => shade(k === "gamma" ? gammaC(z) : recipGamma(z))} n={240} opacity={0.7} />
            <rect x={0} y={0} width={s.x(0)} height={s.y(-3)} fill="currentColor" opacity={0.07} />
            <Seg a={c(0, -3)} b={c(0, 3)} s={s} width={2.4} dash="6 4" />
            {[0, -1, -2, -3, -4].map((n) => <Dot key={n} p={c(n)} s={s} cls="tone-c" />)}
            {chain.slice(1).map((z, j) => <Arrow key={j} a={chain[j]} b={z} s={s} width={2.4} />)}
            <Handle p={p} s={s} name="s" onMove={setP} />
          </>
        )}
      </Stage>
      <Readout>
        Γ({show(p)}) = {show(gammaC(p), 3)}. {steps ? `The integral does not converge here. ${steps} ${steps === 1 ? "step" : "steps"} to the right it does: Γ(${show(chain[steps])}) = ${show(gammaC(chain[steps]), 3)}, and dividing by ${steps === 1 ? "s" : "the product s(s + 1)…"} = ${show(prod, 3)} gives the value.` : "Here the integral converges."} At the red points all colours meet: {k === "gamma" ? "the simple poles." : "for 1/Γ they are simple zeros, and there are no poles."}
      </Readout>
    </Viz>
  );
}
