"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

type Law = "multiply" | "divide" | "power";

const sup = (n: number) => <sup>{n}</sup>;

function Factors({ count, base, kind, crossed = 0 }: { count: number; base: number; kind: "a" | "b"; crossed?: number }) {
  if (count === 0) return <span className="factor-empty">1</span>;
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className={`factor factor-${kind} ${i < crossed ? "factor-gone" : ""}`}>
          {base}
        </span>
      ))}
    </>
  );
}

export function PowerLaws({ base: b0 = "2", m: m0 = "3", n: n0 = "2", law: l0 = "multiply" }: Record<string, string>) {
  const [b, setB] = useState(Number(b0));
  const [m, setM] = useState(Number(m0));
  const [n, setN] = useState(Number(n0));
  const [law, setLaw] = useState<Law>(l0 as Law);
  const cancel = Math.min(m, n);

  return (
    <Viz>
      <Controls>
        <Choice<Law>
          label="Law"
          value={law}
          onChange={setLaw}
          options={[
            { value: "multiply", label: "Multiply" },
            { value: "divide", label: "Divide" },
            { value: "power", label: "Power of a power" },
          ]}
        />
      </Controls>
      <Controls>
        <Stepper label="Base" value={b} min={2} max={9} onChange={setB} />
        <Stepper label="m" value={m} min={0} max={6} onChange={setM} />
        <Stepper label="n" value={n} min={law === "power" ? 1 : 0} max={law === "power" ? 4 : 6} onChange={setN} />
      </Controls>

      {law === "multiply" && (
        <>
          <p className="mono-line">
            {b}{sup(m)} × {b}{sup(n)}
          </p>
          <div className="factor-row">
            <Factors count={m} base={b} kind="a" />
            <span className="factor-op">×</span>
            <Factors count={n} base={b} kind="b" />
          </div>
          <p className="mono-line">
            = <span className="hot">{b}{sup(m + n)}</span>
          </p>
          <Readout>
            {m} factors of {b}, then {n} more: {m + n} factors in all. Powers of the same base multiply by adding exponents.
          </Readout>
        </>
      )}

      {law === "divide" && (
        <>
          <p className="mono-line">
            {b}{sup(m)} ÷ {b}{sup(n)}
          </p>
          <div className="factor-fraction">
            <div className="factor-row">
              <Factors count={m} base={b} kind="a" crossed={cancel} />
            </div>
            <div className="factor-row">
              <Factors count={n} base={b} kind="b" crossed={cancel} />
            </div>
          </div>
          <p className="mono-line">
            ={" "}
            <span className="hot">
              {m >= n ? (
                <>
                  {b}{sup(m - n)}
                </>
              ) : (
                <>
                  1/{b}{sup(n - m)} = {b}{sup(m - n)}
                </>
              )}
            </span>
          </p>
          <Readout>
            {cancel === 0
              ? "Nothing to cancel yet: one side has no factors, which is the empty product 1."
              : `Each ${b} on top cancels one ${b} underneath, ${cancel} times. ${m >= n ? `${m - n} factor${m - n === 1 ? "" : "s"} stay on top.` : `${n - m} stay underneath, which is why a negative exponent means one over a power.`}`}
          </Readout>
        </>
      )}

      {law === "power" && (
        <>
          <p className="mono-line">
            ({b}{sup(m)}){sup(n)}
          </p>
          <div className="factor-groups">
            {Array.from({ length: n }, (_, g) => (
              <div key={g} className="factor-row factor-group">
                <Factors count={m} base={b} kind={g % 2 ? "b" : "a"} />
              </div>
            ))}
          </div>
          <p className="mono-line">
            = <span className="hot">{b}{sup(m * n)}</span>
          </p>
          <Readout>
            {n} copies of {b}{sup(m)}, each with {m} factor{m === 1 ? "" : "s"}: {n} × {m} = {m * n} factors. A power of a power multiplies the exponents.
          </Readout>
        </>
      )}
    </Viz>
  );
}
