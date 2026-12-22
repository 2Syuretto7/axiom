"use client";

import { useState } from "react";
import { type GroupKey, group } from "./groups";
import { Act, PickGroup, Row, tint } from "./gparts";
import { Controls, Readout, Stepper, Viz } from "./parts";

const KEYS: GroupKey[] = ["s3", "z4", "v4"];
const signed = (n: number) => (n < 0 ? `−${-n}` : String(n));

/** Dummit and Foote 7.2: multiplying in the group ring ℤG by collecting equal products. */
export function GroupRingProduct() {
  const [key, setKey] = useState<GroupKey>("s3");
  const G = group(key);
  const fill = (v: number[]) => G.names.map((_, i) => v[i] ?? 0);
  const [a0, setA] = useState([1, 1]);
  const [b0, setB] = useState([1, 0, 0, 2]);
  const [sel, setSel] = useState(1);
  const [a, b] = [fill(a0), fill(b0)];
  const c = G.names.map((_, k) => a.reduce((s, x, i) => s + b.reduce((t, y, j) => t + (G.mul[i][j] === k ? x * y : 0), 0), 0));
  const k = sel % G.n;
  const show = (v: number[]) =>
    v
      .map((x, i): [number, string] => [x, G.names[i]])
      .filter(([x]) => x)
      .map(([x, g], i) => `${x < 0 ? (i ? " − " : "−") : i ? " + " : ""}${Math.abs(x) === 1 ? "" : Math.abs(x)}[${g}]`)
      .join("") || "0";
  const sum = (v: number[]) => v.reduce((s, x) => s + x, 0);
  const pieces = a.flatMap((x, i) => b.map((y, j): [number, number, number] => [i, j, x * y])).filter(([i, j, v]) => v && G.mul[i][j] === k);
  const edit = (v: number[], set: (v: number[]) => void, name: string) => (
    <Row label={`${name} = ${show(v)}`}>
      <Controls>
        {G.names.map((g, i) => (
          <Stepper key={i} label={`[${g}]`} value={v[i]} min={-3} max={3} onChange={(x) => set(v.map((y, j) => (j === i ? x : y)))} />
        ))}
      </Controls>
    </Row>
  );
  const all = G.names.map(() => 1);
  return (
    <Viz label="multiplying in a group ring">
      <Controls>
        <PickGroup keys={KEYS} value={key} onChange={setKey} />
        <Act onClick={() => {
          setA(all);
          setB(all);
        }}>
          Try the sum of all elements, squared
        </Act>
        <Act onClick={() => {
          setA([1, -1]);
          setB(all);
        }}>
          Try a zero divisor
        </Act>
      </Controls>
      {edit(a, setA, "α")}
      {edit(b, setB, "β")}
      <div className="gp-scroll">
        <table className="gp-table">
          <thead>
            <tr>
              <th>αβ</th>
              {b.map((y, j) => (
                <th key={j}>
                  {signed(y)}[{G.names[j]}]
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {a.map((x, i) => (
              <tr key={i}>
                <th>
                  {signed(x)}[{G.names[i]}]
                </th>
                {b.map((y, j) => {
                  const g = G.mul[i][j];
                  return (
                    <td key={j} className={g === k && x * y ? "gp-hit" : undefined} style={{ background: x * y ? tint(g, G.n, 0.35) : undefined, opacity: x * y ? 1 : 0.35 }}>
                      <button type="button" onClick={() => setSel(g)}>
                        {signed(x * y)}[{G.names[g]}]
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout>
        αβ = {show(c)}. The coefficient of [{G.names[k]}] collects the cells of one colour: {pieces.length ? pieces.map(([, , v]) => (v < 0 ? `(${signed(v)})` : v)).join(" + ") : "nothing"} = {signed(c[k])}. {c.every((x) => !x) && a.some(Boolean) && b.some(Boolean) ? "Neither factor is 0, so these are zero divisors. " : ""}Adding up coefficients is a ring homomorphism to ℤ: {signed(sum(a))} · {signed(sum(b))} = {signed(sum(c))}.
      </Readout>
    </Viz>
  );
}
