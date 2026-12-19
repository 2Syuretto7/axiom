"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";

const SETS: Record<string, number[]> = {
  rosen: [1, 2, 4, 5, 12, 20],
  twelve: [1, 2, 3, 4, 6, 12],
  thirty: [1, 2, 3, 5, 6, 10, 15, 30],
};

const below = (a: number, b: number) => a !== b && b % a === 0;

/** Number of total orders compatible with divisibility on S, by dynamic programming over subsets. */
function countExtensions(S: number[]): number {
  const n = S.length;
  const ways = new Array(1 << n).fill(0);
  ways[0] = 1;
  for (let mask = 0; mask < 1 << n; mask++) {
    if (!ways[mask]) continue;
    for (let i = 0; i < n; i++) {
      if (mask & (1 << i)) continue;
      const ok = S.every((x, j) => !(below(x, S[i]) && !(mask & (1 << j))));
      if (ok) ways[mask | (1 << i)] += ways[mask];
    }
  }
  return ways[(1 << n) - 1];
}

/** Rosen 9.6: topological sorting, by repeatedly removing a minimal element of what is left. */
export function TopologicalSort() {
  const [key, setKey] = useState("rosen");
  const [order, setOrder] = useState<number[]>([]);
  const S = SETS[key];
  const left = S.filter((x) => !order.includes(x));
  const minimal = left.filter((x) => !left.some((y) => below(y, x)));
  return (
    <Viz label="Topological sorting">
      <Controls>
        <Choice
          label="poset under divisibility"
          options={[
            { value: "rosen", label: "{1, 2, 4, 5, 12, 20}" },
            { value: "twelve", label: "divisors of 12" },
            { value: "thirty", label: "divisors of 30" },
          ]}
          value={key}
          onChange={(v) => {
            setKey(v);
            setOrder([]);
          }}
        />
      </Controls>
      <Controls>
        {left.map((x) => (
          <button key={x} type="button" className="viz-button" disabled={!minimal.includes(x)} onClick={() => setOrder([...order, x])}>
            {x}
          </button>
        ))}
        <button type="button" className="viz-button" disabled={order.length === 0} onClick={() => setOrder([])}>
          start again
        </button>
      </Controls>
      <Readout>
        {left.length > 0
          ? `Order so far: ${order.length ? order.join(" ≺ ") : "empty"}. The minimal elements of what is left, the ones no remaining element divides, are ${minimal.join(" and ")}; only these can be chosen next.`
          : `Done: ${order.join(" ≺ ")} is a total order compatible with divisibility. Each choice of minimal element gives a different one; this poset has ${countExtensions(S)} compatible total orders in all.`}
      </Readout>
    </Viz>
  );
}
