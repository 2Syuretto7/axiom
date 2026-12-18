"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve } from "./plot";

type Kind = "power" | "root";
const sup = ["⁰", "¹", "²", "³", "⁴", "⁵", "⁶", "⁷", "⁸"];

/** The powers xⁿ and roots x^(1/n), with the previous member of the family drawn faintly for comparison. */
export function PowerFamily() {
  const [kind, setKind] = useState<Kind>("power");
  const [n, setN] = useState(2);
  const pow = (m: number) => (x: number) => x ** m;
  const root = (m: number) => (x: number) => (x >= 0 ? x ** (1 / m) : m % 2 ? -((-x) ** (1 / m)) : NaN);
  const f = kind === "power" ? pow(n) : root(n);
  const prev = n > 1 ? (kind === "power" ? pow(n - 1) : root(n - 1)) : null;
  const name = kind === "power" ? `x${sup[n]}` : n === 1 ? "x" : n === 2 ? "√x" : `x^(1/${n})`;
  const even = n % 2 === 0;
  const text =
    kind === "power"
      ? n === 1
        ? "y = x is the line through the origin with slope 1."
        : even
          ? `An even power: a U, symmetric in the y-axis, through (−1, 1), (0, 0) and (1, 1). Between −1 and 1 it lies below the previous power; beyond, it climbs faster. Both ends go up.`
          : `An odd power: it rises from bottom left to top right through (−1, −1), (0, 0) and (1, 1), unchanged by a half-turn. Left end down, right end up.`
      : n === 1
        ? "The first root of x is x itself."
        : even
          ? `An even root: defined only for x ≥ 0, since no real number raised to an even power is negative. It rises ever more slowly, and lies above the previous root between 0 and 1.`
          : `An odd root: defined for every x, and odd. It is the mirror image of x${sup[n]} in the line y = x, because it undoes it.`;
  return (
    <Viz label="powers and roots">
      <Controls>
        <Choice
          label="Family"
          value={kind}
          onChange={setKind}
          options={[
            { value: "power", label: "Powers xⁿ" },
            { value: "root", label: "Roots x^(1/n)" },
          ]}
        />
        <Stepper label="n" value={n} min={1} max={8} onChange={setN} />
      </Controls>
      <p className="mono-line">
        <span className="hot">y = {name}</span>
        {prev ? " · faint: the previous one" : ""}
      </p>
      <Plot xmin={-2.5} xmax={2.5} ymin={-2.5} ymax={2.5} width={440} height={400} label={`Graph of y = ${name}. ${text}`}>
        {(s) => (
          <>
            {prev ? <path d={curve(prev, -2.5, 2.5, s, 500)} fill="none" stroke="currentColor" strokeWidth={2} opacity={0.3} /> : null}
            <path d={curve(f, -2.5, 2.5, s, 500)} fill="none" stroke="var(--link)" strokeWidth={2.5} />
            {[-1, 0, 1].map((x) =>
              Number.isFinite(f(x)) ? <circle key={x} cx={s.x(x)} cy={s.y(f(x))} r={3.5} fill="var(--link)" /> : null,
            )}
          </>
        )}
      </Plot>
      <Readout>{text}</Readout>
    </Viz>
  );
}
