"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

const ZERO = BigInt(0);
const ONE = BigInt(1);
const TEN = BigInt(10);

/** Finds the square root of n one decimal digit at a time, using exact whole-number arithmetic. */
function rootRows(n: number, places: number) {
  const N = BigInt(n);
  let x = ZERO; // the root so far, times 10^k
  while ((x + ONE) * (x + ONE) <= N) x++;
  const rows: { k: number; lo: bigint; hi: bigint; d: number }[] = [];
  let exact = x * x === N;
  for (let k = 1; k <= places && !exact; k++) {
    const scale = BigInt(100) ** BigInt(k);
    const target = N * scale;
    let d = 0;
    while (d < 9 && (x * TEN + BigInt(d + 1)) * (x * TEN + BigInt(d + 1)) <= target) d++;
    const lo = x * TEN + BigInt(d);
    rows.push({ k, lo, hi: lo + ONE, d });
    x = lo;
    if (lo * lo === target) exact = true;
  }
  return { rows, exact };
}

const show = (v: bigint, k: number) => {
  const s = v.toString().padStart(k + 1, "0");
  return k === 0 ? s : `${s.slice(0, s.length - k)}.${s.slice(s.length - k)}`;
};

export function RootDigits({ n: n0 = "2" }: Record<string, string>) {
  const [n, setN] = useState(Number(n0));
  const [places, setPlaces] = useState(0);
  const a = Math.floor(Math.sqrt(n));
  const { rows, exact } = rootRows(n, places);
  const perfect = a * a === n;
  const last = rows[rows.length - 1];

  return (
    <Viz>
      <Controls>
        <Stepper label="Number" value={n} min={2} max={99} onChange={(v) => { setN(v); setPlaces(0); }} />
      </Controls>
      <p className="mono-line">
        {perfect ? (
          <>
            {a}² = {n}
          </>
        ) : (
          <>
            {a}² = {a * a} {"<"} {n} {"<"} {(a + 1) ** 2} = {a + 1}²
          </>
        )}
      </p>
      {rows.map((r) => (
        <p key={r.k} className="mono-line">
          {show(r.lo, r.k)}² = {show(r.lo * r.lo, 2 * r.k)} ≤ {n}
          {r.d < 9 && (
            <>
              {" "}{"<"} {show(r.hi * r.hi, 2 * r.k)} = {show(r.hi, r.k)}²
            </>
          )}
        </p>
      ))}
      <p className="mono-line" style={{ fontSize: 22, lineHeight: "32px" }}>
        √{n} = <span className="hot">{last ? show(last.lo, last.k) : a}</span>
        {exact || perfect ? "" : "…"}
      </p>
      <Controls>
        <button type="button" className="button button-primary button-small" disabled={perfect || exact || places >= 8} onClick={() => setPlaces(places + 1)}>
          Next digit
        </button>
        <button type="button" className="button button-tertiary button-small" onClick={() => setPlaces(0)}>
          Start again
        </button>
      </Controls>
      <Readout>
        {perfect
          ? `${n} is a perfect square, so its root is the whole number ${a}. Try a number that is not a square.`
          : exact
            ? "The square came out exactly, so the root is a terminating decimal."
            : places === 0
              ? `√${n} lies between ${a} and ${a + 1}. Press Next digit: each time, we pick the largest digit whose square still does not pass ${n}.`
              : `Each new digit traps √${n} in an interval ten times narrower. The squares get closer and closer to ${n}, but none of them lands on it.`}
      </Readout>
    </Viz>
  );
}
