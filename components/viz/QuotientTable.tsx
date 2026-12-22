"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { type GroupKey, cosets, group, identify, isNormal, quotient, subName, subgroups } from "./groups";
import { PickGroup, tint, Pick } from "./gparts";

const KEYS: GroupKey[] = ["z6", "s3", "d8", "q8", "a4"];
const FIRST: Partial<Record<GroupKey, string>> = { z6: "⟨3⟩", s3: "⟨(1 2 3)⟩", d8: "⟨r²⟩", q8: "⟨−1⟩" };
const pick = (k: GroupKey) => Math.max(1, subgroups(group(k)).findIndex((H) => (FIRST[k] ? subName(group(k), H) === FIRST[k] : H.length === 4)));

/** Dummit and Foote 3.1: sort the table of G by the cosets of H. The blocks have one colour each exactly when H is normal. */
export function QuotientTable() {
  const [key, setKey] = useState<GroupKey>("d8");
  const [h, setH] = useState(() => pick("d8"));
  const [zoom, setZoom] = useState<"all" | "blocks">("all");
  const G = group(key);
  const S = subgroups(G);
  const H = S[h];
  const cs = cosets(G, H);
  const normal = isNormal(G, H);
  const at = (x: number) => cs.findIndex((c) => c.includes(x));
  const order = cs.flat();
  const k = H.length;
  const cell = G.n > 8 ? 26 : 38;
  const size = G.n * cell;
  // One block that mixes colours, for the explanation.
  const mixed = normal ? null : cs.flatMap((A) => cs.map((B) => [A, B])).find(([A, B]) => new Set(A.flatMap((x) => B.map((y) => at(G.mul[x][y])))).size > 1)!;
  const w = mixed && { a: mixed[0], b: mixed[1][0], other: mixed[0].map((x) => G.mul[x][mixed[1][0]]).findIndex((v, _, all) => at(v) !== at(all[0])) };
  return (
    <Viz label="a group table, sorted by cosets">
      <Controls>
        <PickGroup
          keys={KEYS}
          value={key}
          onChange={(x) => {
            setKey(x);
            setH(pick(x));
            setZoom("all");
          }}
        />
        <Pick label="Subgroup H" value={String(h)} onChange={(v) => {
          setH(Number(v));
          setZoom("all");
        }} options={S.map((A, i) => ({ value: String(i), label: A.length === G.n ? G.label : subName(G, A) }))} />
        {normal && (
          <Choice
            label="Show"
            value={zoom}
            onChange={setZoom}
            options={[
              { value: "all", label: "elements" },
              { value: "blocks", label: "cosets only" },
            ]}
          />
        )}
      </Controls>
      <svg viewBox={`0 0 ${size + cell} ${size + cell}`} width={size + cell} height={size + cell} role="img" aria-label={`The table of ${G.label} sorted into ${cs.length} by ${cs.length} blocks; ${normal ? "each block has one colour" : "some blocks mix colours"}`}>
        {order.map((x, i) =>
          order.map((y, j) => {
            const v = G.mul[x][y];
            return (
              <g key={`${i}-${j}`}>
                <rect x={(j + 1) * cell} y={(i + 1) * cell} width={cell} height={cell} fill={tint(at(v), cs.length, 0.5)} />
                {zoom === "all" && (
                  <text x={(j + 1.5) * cell} y={(i + 1.5) * cell + 4} textAnchor="middle" fontSize={G.n > 8 ? 7 : 12} fill="currentColor">
                    {G.names[v]}
                  </text>
                )}
              </g>
            );
          }),
        )}
        {zoom === "all" &&
          order.map((x, i) => (
            <g key={i} opacity={0.75}>
              <text x={cell / 2} y={(i + 1.5) * cell + 4} textAnchor="middle" fontSize={G.n > 8 ? 7 : 12} fill="currentColor">
                {G.names[x]}
              </text>
              <text x={(i + 1.5) * cell} y={cell / 2 + 6} textAnchor="middle" fontSize={G.n > 8 ? 7 : 12} fill="currentColor">
                {G.names[x]}
              </text>
            </g>
          ))}
        {cs.map((A, i) =>
          cs.map((B, j) => (
            <g key={`${i}-${j}`}>
              <rect x={(j * k + 1) * cell} y={(i * k + 1) * cell} width={k * cell} height={k * cell} fill="none" stroke="currentColor" strokeWidth={1.5} />
              {zoom === "blocks" && (
                <text x={(j * k + 1 + k / 2) * cell} y={(i * k + 1 + k / 2) * cell + 5} textAnchor="middle" fontSize={14} fill="currentColor">
                  {G.names[cs[at(G.mul[A[0]][B[0]])][0]]}H
                </text>
              )}
            </g>
          )),
        )}
      </svg>
      <Readout>
        {normal
          ? `Every block has one colour, so coset times coset is a coset: H is normal and the blocks are themselves the table of G/H, of order ${cs.length}. Here G/H ≅ ${identify(quotient(G, H))}.`
          : `Some blocks mix colours. ${G.names[w!.a[0]]} and ${G.names[w!.a[w!.other]]} lie in one coset, but ${G.names[w!.a[0]]} · ${G.names[w!.b]} = ${G.names[G.mul[w!.a[0]][w!.b]]} and ${G.names[w!.a[w!.other]]} · ${G.names[w!.b]} = ${G.names[G.mul[w!.a[w!.other]][w!.b]]} lie in different ones. The product of cosets is not well defined, because H is not normal.`}
      </Readout>
    </Viz>
  );
}
