"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { mod } from "./gfp";
import { tap } from "./gparts";

/** Dummit and Foote 1.4: count GL₂(𝔽_q) one column at a time. */
export function MatrixCount() {
  const [q, setQ] = useState<"2" | "3" | "5">("3");
  const [u, setU] = useState<[number, number] | null>([1, 2]);
  const [v, setV] = useState<[number, number] | null>(null);
  const p = Number(q);
  const cell = p === 5 ? 44 : 54;
  const S = p * cell;
  const cells = Array.from({ length: p * p }, (_, i): [number, number] => [i % p, Math.floor(i / p)]);
  const onLine = ([x, y]: [number, number]) => !!u && mod(x * u[1] - y * u[0], p) === 0;
  const zero = ([x, y]: [number, number]) => x === 0 && y === 0;
  const pick = (c: [number, number]) => {
    if (u && !v && !onLine(c)) setV(c);
    else if (!zero(c)) {
      setU(c);
      setV(null);
    }
  };
  const is = (a: [number, number] | null, [x, y]: [number, number]) => !!a && a[0] === x && a[1] === y;
  const det = u && v ? mod(u[0] * v[1] - u[1] * v[0], p) : 0;
  const n1 = p * p - 1;
  const n2 = p * p - p;
  return (
    <Viz label="building an invertible matrix, column by column">
      <Controls>
        <Choice
          label="Field"
          value={q}
          onChange={(x) => {
            setQ(x);
            setU(null);
            setV(null);
          }}
          options={[
            { value: "2", label: "𝔽₂" },
            { value: "3", label: "𝔽₃" },
            { value: "5", label: "𝔽₅" },
          ]}
        />
      </Controls>
      <svg viewBox={`-1 -1 ${S + 2} ${S + 2}`} width={S + 2} height={S + 2} role="group" aria-label={`The ${p * p} vectors of the plane over a field with ${p} elements`}>
        {cells.map((c) => {
          const [x, y] = c;
          const first = is(u, c);
          const second = is(v, c);
          const banned = zero(c) || onLine(c);
          return (
            <g key={`${x}${y}`} {...tap(`vector (${x}, ${y})${banned ? ", a multiple of the first column" : ""}`, () => pick(c), first || second)}>
              <rect x={x * cell} y={(p - 1 - y) * cell} width={cell} height={cell} fill={first ? "var(--link)" : second ? "var(--success)" : banned ? "var(--error)" : "var(--canvas)"} fillOpacity={first || second ? 0.85 : banned ? 0.22 : 1} stroke="currentColor" strokeOpacity={0.4} />
              <text x={(x + 0.5) * cell} y={(p - 0.5 - y) * cell + 5} textAnchor="middle" fontSize={14} fill={first || second ? "var(--canvas)" : "currentColor"}>
                {x},{y}
              </text>
            </g>
          );
        })}
      </svg>
      <Readout>
        {!u
          ? `First column: any vector but 0, so ${n1} choices. Tap one.`
          : !v
            ? `First column (${u.join(", ")}). Its ${p} multiples are shaded: they are useless as a second column. That leaves ${p * p} − ${p} = ${n2} choices. Tap one.`
            : `The matrix with columns (${u.join(", ")}) and (${v.join(", ")}) has determinant ${det} ≠ 0. Tap any vector to start another.`}{" "}
        In all |GL₂(𝔽{p === 2 ? "₂" : p === 3 ? "₃" : "₅"})| = {n1} · {n2} = {n1 * n2}.
      </Readout>
    </Viz>
  );
}
