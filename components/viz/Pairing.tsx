"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

type Mode = "zz" | "pair";

/** Velleman's zigzag f : Z+ → Z. */
const zig = (n: number) => (n % 2 === 0 ? n / 2 : (1 - n) / 2);
/** Its inverse: the n with zig(n) = m. */
const unzig = (m: number) => (m > 0 ? 2 * m : 1 - 2 * m);
/** Velleman's pairing f : Z+ × Z+ → Z+. */
const pair = (i: number, j: number) => ((i + j - 2) * (i + j - 1)) / 2 + i;
/** Its inverse: the (i, j) with pair(i, j) = n. */
const unpair = (n: number): [number, number] => {
  let s = 0;
  while (((s + 1) * (s + 2)) / 2 < n) s++;
  const i = n - (s * (s + 1)) / 2;
  return [i, s + 2 - i];
};
const minus = (x: number) => (x < 0 ? `−${-x}` : String(x));

const SIZE = 7;

/** Two of the surprising one-to-one correspondences of L1.1.7.1, entered from either side. */
export function Pairing() {
  const [mode, setMode] = useState<Mode>("pair");
  const [m, setM] = useState(-3);
  const [n, setN] = useState(8);
  const [ii, jj] = unpair(n);
  return (
    <Viz>
      <Controls>
        <Choice
          label="Correspondence"
          value={mode}
          onChange={setMode}
          options={[
            { value: "zz", label: "Z⁺ → Z" },
            { value: "pair", label: "Z⁺ × Z⁺ → Z⁺" },
          ]}
        />
        {mode === "zz" ? (
          <Stepper label="m" value={m} min={-9} max={9} onChange={setM} format={minus} />
        ) : (
          <Stepper label="n" value={n} min={1} max={28} onChange={setN} />
        )}
      </Controls>
      {mode === "zz" ? (
        <table className="rc-table pr-table">
          <thead>
            <tr>
              <th scope="col">n</th>
              <th scope="col">f(n)</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 9 }, (_, k) => Math.max(1, unzig(m) - 4) + k).map((k) => (
              <tr key={k}>
                <td className={zig(k) === m ? "pr-hit" : undefined}>{k}</td>
                <td className={zig(k) === m ? "pr-hit" : undefined}>{minus(zig(k))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table className="rc-table pr-table">
            <thead>
              <tr>
                <th scope="col">i \ j</th>
                {Array.from({ length: SIZE }, (_, k) => (
                  <th key={k} scope="col">
                    {k + 1}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: SIZE }, (_, a) => (
                <tr key={a}>
                  <th scope="row">{a + 1}</th>
                  {Array.from({ length: SIZE }, (_, b) => {
                    const v = pair(a + 1, b + 1);
                    const cls = v === n ? "pr-hit" : v < n ? "pr-done" : a + b + 2 === ii + jj ? "pr-diag" : undefined;
                    return (
                      <td key={b} className={cls}>
                        {v <= 28 ? v : "·"}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Readout>
        {mode === "zz"
          ? `m = ${minus(m)} is hit by exactly one n, namely n = ${unzig(m)}: ${m > 0 ? `m > 0, so n = 2m is even and f(n) = n/2 = ${m}` : `m ≤ 0, so n = 1 − 2m is odd and f(n) = (1 − n)/2 = ${minus(m)}`}. Positive values come from even n, the rest from odd n, so no value is hit twice.`
          : `n = ${n} is f(${ii}, ${jj}). It sits on the diagonal i + j = ${ii + jj}, which holds the ${ii + jj - 1} numbers from ${pair(1, ii + jj - 1)} to ${pair(ii + jj - 1, 1)}. Shaded cells are the values below n: the diagonals are filled in order, each from top right to bottom left, so every positive integer appears exactly once.`}
      </Readout>
    </Viz>
  );
}
