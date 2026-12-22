"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { cycleString, cyclesOf, group, setName } from "./groups";
import { Elements, Row, tap, tint } from "./gparts";

type On = "corners" | "sides" | "diagonals" | "conjugation";
const PT: [number, number][] = [
  [50, 50],
  [210, 50],
  [210, 210],
  [50, 210],
];
// Vertices 0..3 run clockwise; rⁱ sends v to v + i and s fixes vertices 0 and 2.
const move = (g: number, v: number) => (g < 4 ? (v + g) % 4 : (8 - (v + g - 4)) % 4);

/** Dummit and Foote 1.7: one group, D₈, acting on four different sets. */
export function SquareActions() {
  const G = group("d8");
  const [set, setSet] = useState<On>("corners");
  const [g, setG] = useState(1);
  const [a, setA] = useState(0);
  const sides = [0, 1, 2, 3];
  const act = (h: number, x: number): number => {
    if (set === "corners") return move(h, x);
    if (set === "sides") return sides.find((k) => [move(h, x), move(h, (x + 1) % 4)].every((v) => v === k || v === (k + 1) % 4))!;
    if (set === "diagonals") return move(h, x) % 2;
    return G.mul[G.mul[h][x]][G.inv[h]];
  };
  const size = set === "diagonals" ? 2 : set === "conjugation" ? 8 : 4;
  const names = (x: number) => (set === "corners" ? String(x + 1) : set === "sides" ? "abcd"[x] : set === "diagonals" ? ["d₁", "d₂"][x] : G.names[x]);
  const perm = Array.from({ length: size }, (_, x) => act(g, x));
  const elements = G.names.map((_, h) => h);
  const orbits: number[][] = [];
  for (let x = 0; x < size; x++) if (!orbits.some((o) => o.includes(x))) orbits.push([...new Set(elements.map((h) => act(h, x)))].sort((p, q) => p - q));
  const orbit = orbits.find((o) => o.includes(a))!;
  const stab = elements.filter((h) => act(h, a) === a);
  const kernel = elements.filter((h) => perm.every((_, x) => act(h, x) === x));
  const colour = (x: number) => tint(orbits.findIndex((o) => o.includes(x)), orbits.length, 0.75);
  const mid = (k: number): [number, number] => [(PT[k][0] + PT[(k + 1) % 4][0]) / 2, (PT[k][1] + PT[(k + 1) % 4][1]) / 2];
  const spots: [number, number][] = set === "corners" ? PT : set === "sides" ? sides.map(mid) : [[90, 90], [170, 90]];
  return (
    <Viz label="one group, four actions">
      <Controls>
        <Choice<On>
          label="D₈ acts on"
          value={set}
          onChange={(v) => {
            setSet(v);
            setA(0);
          }}
          options={[
            { value: "corners", label: "corners" },
            { value: "sides", label: "sides" },
            { value: "diagonals", label: "diagonals" },
            { value: "conjugation", label: "itself, by gxg⁻¹" },
          ]}
        />
      </Controls>
      <Row label="Choose g">
        <Elements G={G} label="g" pick={setG} on={(h) => h === g} />
      </Row>
      {set === "conjugation" ? (
        <Row label="Choose a point x of the set (colours are orbits)">
          <Elements G={G} label="x" pick={setA} on={(x) => x === a} colour={(x) => tint(orbits.findIndex((o) => o.includes(x)), orbits.length)} />
        </Row>
      ) : (
        <svg viewBox="0 0 260 260" width={260} height={260} role="group" aria-label={`A square with its ${set}; ${names(a)} is selected and goes to ${names(perm[a])}`}>
          <polygon points={PT.map((p) => p.join()).join(" ")} fill="none" stroke="currentColor" strokeOpacity={0.6} strokeWidth={1.5} />
          <line x1={50} y1={50} x2={210} y2={210} stroke="currentColor" strokeOpacity={set === "diagonals" ? 0.7 : 0.15} strokeWidth={1.5} />
          <line x1={210} y1={50} x2={50} y2={210} stroke="currentColor" strokeOpacity={set === "diagonals" ? 0.7 : 0.15} strokeWidth={1.5} />
          {perm[a] !== a && <line x1={spots[a][0]} y1={spots[a][1]} x2={spots[perm[a]][0]} y2={spots[perm[a]][1]} stroke="var(--link)" strokeWidth={3} strokeDasharray="7 5" />}
          {spots.map(([x, y], i) => (
            <g key={i} {...tap(`Select ${names(i)}`, () => setA(i), i === a)}>
              <circle cx={x} cy={y} r={17} fill="var(--canvas)" />
              <circle cx={x} cy={y} r={17} fill={colour(i)} stroke={i === a ? "var(--link)" : "currentColor"} strokeWidth={i === a ? 3 : 1} />
              <text x={x} y={y + 5} textAnchor="middle" fontSize={14} fill="currentColor">
                {names(i)}
              </text>
            </g>
          ))}
        </svg>
      )}
      <Readout>
        σ<sub>g</sub> for g = {G.names[g]} is {cyclesOf(perm).some((c) => c.length > 1) ? cycleString(perm, names) : "the identity: g moves nothing"}. It sends {names(a)} to {names(perm[a])}. The orbit of {names(a)} is {`{${orbit.map(names).join(", ")}}`} and its stabiliser is {setName(G, stab)}: {orbit.length} · {stab.length} = 8. The kernel is {setName(G, kernel)}, so the action is {kernel.length === 1 ? "faithful" : "not faithful"}{orbits.length === 1 ? " and transitive" : `, with ${orbits.length} orbits`}.
      </Readout>
    </Viz>
  );
}
