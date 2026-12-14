"use client";

import { useState } from "react";
import { Readout, Stepper, Viz } from "./parts";

const mod = (x: number, m: number) => ((x % m) + m) % m;

/** Addition and multiplication tables of Z_m, with a check that any representatives give the same answer. */
export function ModTable() {
  const [m, setM] = useState(5);
  const [op, setOp] = useState<"+" | "×">("+");
  const [a, setA] = useState(7);
  const [b, setB] = useState(-2);
  const f = (x: number, y: number) => (op === "+" ? x + y : x * y);
  const ra = mod(a, m);
  const rb = mod(b, m);
  const raw = f(a, b);
  const rows = Array.from({ length: m }, (_, i) => i);
  const zeroDivisors = op === "×" ? rows.filter((x) => x !== 0 && rows.some((y) => y !== 0 && mod(x * y, m) === 0)) : [];

  return (
    <Viz>
      <div className="viz-controls">
        <Stepper label="m" value={m} min={2} max={12} onChange={setM} />
        <div className="choice" role="group" aria-label="Operation">
          {(["+", "×"] as const).map((o) => (
            <button key={o} type="button" className="choice-option" aria-pressed={o === op} onClick={() => setOp(o)}>
              {o === "+" ? "addition" : "multiplication"}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-wrap">
        <table className="mt-table" aria-label={`${op === "+" ? "Addition" : "Multiplication"} table of Z${m}`}>
          <thead>
            <tr>
              <th scope="col">{op}</th>
              {rows.map((y) => (
                <th key={y} scope="col" className={y === rb ? "mt-pick" : undefined}>
                  [{y}]
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((x) => (
              <tr key={x}>
                <th scope="row" className={x === ra ? "mt-pick" : undefined}>
                  [{x}]
                </th>
                {rows.map((y) => {
                  const v = mod(f(x, y), m);
                  const cls = [x === ra && y === rb ? "mt-hit" : "", op === "×" && v === 0 && x && y ? "mt-zero" : ""].join(" ").trim();
                  return (
                    <td key={y} className={cls || undefined}>
                      {v}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="viz-controls">
        <Stepper label="a" value={a} min={-30} max={30} onChange={setA} />
        <Stepper label="b" value={b} min={-30} max={30} onChange={setB} />
      </div>
      <p className="viz-hint">
        An entry r in the table stands for the class [r]. Pick any representatives a and b. Their classes are [{a}] = [{ra}] and [{b}] = [{rb}].
      </p>
      <Readout>
        {a} {op} {b < 0 ? `(${b})` : b} = {raw}, and [{raw}] = [{mod(raw, m)}], which is the highlighted entry [{ra}] {op} [{rb}] of the table. Change a or b by a multiple of {m} and the answer stays in the same class.
        {op === "×" && (zeroDivisors.length ? ` Each of [${zeroDivisors.join("], [")}] times some non-zero class gives [0] (shaded).` : ` No two non-zero classes multiply to [0].`)}
      </Readout>
    </Viz>
  );
}
