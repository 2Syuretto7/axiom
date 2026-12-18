"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { Plot, curve } from "./plot";

type Key = "a" | "b" | "c" | "d" | "e" | "f";
const FN: Record<Key, { name: string; f: (x: number) => number }> = {
  a: { name: "x⁴ − 3x²", f: (x) => x ** 4 - 3 * x * x },
  b: { name: "x³ − 2x", f: (x) => x ** 3 - 2 * x },
  c: { name: "3x/(x² + 1)", f: (x) => (3 * x) / (x * x + 1) },
  d: { name: "x³ − 2x + 1", f: (x) => x ** 3 - 2 * x + 1 },
  e: { name: "2|x − 1| − 1", f: (x) => 2 * Math.abs(x - 1) - 1 },
  f: { name: "|x| − 2", f: (x) => Math.abs(x) - 2 },
};
type Move = "mirror" | "turn";

/** Reflect a graph in the y-axis, or turn it half a turn about the origin, and see whether it lands on itself. */
export function EvenOdd() {
  const [key, setKey] = useState<Key>("a");
  const [move, setMove] = useState<Move>("mirror");
  const f = FN[key].f;
  const g = move === "mirror" ? (x: number) => f(-x) : (x: number) => -f(-x);
  let same = true;
  for (let i = -40; i <= 40; i++) {
    const x = i / 10;
    if (Math.abs(f(x) - g(x)) > 1e-9) same = false;
  }
  const word = move === "mirror" ? "even" : "odd";
  return (
    <Viz label="even and odd">
      <Controls>
        <Choice label="Function" value={key} onChange={setKey} options={(Object.keys(FN) as Key[]).map((k) => ({ value: k, label: FN[k].name }))} />
      </Controls>
      <Controls>
        <Choice
          label="Move"
          value={move}
          onChange={setMove}
          options={[
            { value: "mirror", label: "Mirror in the y-axis" },
            { value: "turn", label: "Half-turn about the origin" },
          ]}
        />
      </Controls>
      <p className="mono-line">
        f(x) = {FN[key].name} · moved: y = {move === "mirror" ? "f(−x)" : "−f(−x)"}
      </p>
      <Plot xmin={-4} xmax={4} ymin={-4} ymax={4} width={440} height={380} label={`Graph of f(x) = ${FN[key].name} and its ${move === "mirror" ? "mirror image in the y-axis" : "half-turn about the origin"}, dashed.`}>
        {(s) => (
          <>
            <path d={curve(f, -4, 4, s, 500)} fill="none" stroke="var(--link)" strokeWidth={2.5} />
            <path d={curve(g, -4, 4, s, 500)} fill="none" stroke="var(--error)" strokeWidth={2} strokeDasharray="6 5" />
          </>
        )}
      </Plot>
      <Readout>
        {same
          ? `The moved graph (dashed) lands exactly on the original: f is ${word}.`
          : `The moved graph (dashed) does not land on the original, so f is not ${word}. Try the other move too.`}
      </Readout>
    </Viz>
  );
}
