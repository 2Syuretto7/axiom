"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";

type Pt = [number, number];
type MapDef = { name: string; countries: Pt[][]; names: string[] };

const ring = (k: number, r: number, turn = 0): Pt[] =>
  Array.from({ length: k }, (_, i) => {
    const t = ((i + turn) * 2 * Math.PI) / k - Math.PI / 2;
    return [150 + r * Math.cos(t), 125 + r * Math.sin(t)] as Pt;
  });

/** A centre country with k countries around it. */
function wheelMap(k: number, name: string, inner: number): MapDef {
  const p = ring(k, inner);
  const q = ring(k, 112);
  const countries: Pt[][] = [p];
  for (let i = 0; i < k; i++) countries.push([p[i], p[(i + 1) % k], q[(i + 1) % k], q[i]]);
  return { name, countries, names: ["centre", ...Array.from({ length: k }, (_, i) => `${i + 1}`)] };
}

const MAPS: Record<string, MapDef> = {
  four: wheelMap(3, "four mutual neighbours", 45),
  five: wheelMap(5, "centre with five around", 42),
  six: wheelMap(6, "centre with six around", 42),
};

const FILLS = ["var(--link)", "var(--error)", "var(--success)", "currentColor"];

const same = (a: Pt, b: Pt) => Math.abs(a[0] - b[0]) < 0.01 && Math.abs(a[1] - b[1]) < 0.01;

/** Countries are neighbours when they share a side (two corners). */
function neighbours(m: MapDef): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i < m.countries.length; i++)
    for (let j = i + 1; j < m.countries.length; j++) {
      const shared = m.countries[i].filter((a) => m.countries[j].some((b) => same(a, b))).length;
      if (shared >= 2) out.push([i, j]);
    }
  return out;
}

const centroid = (c: Pt[]): Pt => [c.reduce((s, p) => s + p[0], 0) / c.length, c.reduce((s, p) => s + p[1], 0) / c.length];

/** Lovász 13.4: colour the countries of a map by clicking; the dual graph joins neighbouring capitals. */
export function MapColouring() {
  const [key, setKey] = useState("five");
  const [dual, setDual] = useState("hide");
  const [colours, setColours] = useState<Record<string, number[]>>({});
  const m = MAPS[key];
  const col = colours[key] ?? m.countries.map(() => -1);
  const nb = neighbours(m);
  const clash = nb.filter(([i, j]) => col[i] >= 0 && col[i] === col[j]);
  const used = new Set(col.filter((c) => c >= 0)).size;
  const done = col.every((c) => c >= 0);
  const click = (i: number) => {
    const next = [...col];
    next[i] = next[i] === 3 ? -1 : next[i] + 1;
    setColours({ ...colours, [key]: next });
  };
  return (
    <Viz label="Colouring a map">
      <Controls>
        <Choice label="map" options={Object.entries(MAPS).map(([value, x]) => ({ value, label: x.name }))} value={key} onChange={setKey} />
        <Choice
          label="dual graph"
          options={[
            { value: "hide", label: "hide" },
            { value: "show", label: "show" },
          ]}
          value={dual}
          onChange={setDual}
        />
        <button type="button" className="viz-button" onClick={() => setColours({ ...colours, [key]: m.countries.map(() => -1) })}>
          clear
        </button>
      </Controls>
      <svg viewBox="0 0 300 250" style={{ width: "100%", maxWidth: 420, display: "block", margin: "0 auto" }} role="img" aria-label="a map of countries; click a country to change its colour">
        {m.countries.map((c, i) => (
          <polygon
            key={i}
            points={c.map((p) => p.join(",")).join(" ")}
            fill={col[i] >= 0 ? FILLS[col[i]] : "var(--canvas)"}
            fillOpacity={col[i] >= 0 ? 0.45 : 1}
            stroke="currentColor"
            strokeWidth={1.5}
            onClick={() => click(i)}
            style={{ cursor: "pointer" }}
          />
        ))}
        {m.countries.map((c, i) => {
          const [x, y] = centroid(c);
          return (
            <text key={`t${i}`} x={x} y={y + 4} fontSize={11} textAnchor="middle" fill="currentColor" pointerEvents="none">
              {col[i] >= 0 ? `${m.names[i]}: ${col[i] + 1}` : m.names[i]}
            </text>
          );
        })}
        {dual === "show"
          ? nb.map(([i, j]) => {
              const a = centroid(m.countries[i]);
              const b = centroid(m.countries[j]);
              const bad = clash.some(([u, v]) => u === i && v === j);
              return <line key={`${i}-${j}`} x1={a[0]} y1={a[1] + 10} x2={b[0]} y2={b[1] + 10} stroke={bad ? "var(--error)" : "currentColor"} strokeWidth={bad ? 2.5 : 1.2} strokeDasharray="5 3" pointerEvents="none" />;
            })
          : null}
      </svg>
      <Readout>
        Click a country to cycle through colours 1 to 4. Colours used: {used}.{" "}
        {clash.length > 0
          ? `Neighbours with the same colour: ${clash.map(([i, j]) => `${m.names[i]} and ${m.names[j]}`).join("; ")}.`
          : done
            ? "Every country is coloured and no two neighbours share a colour."
            : "No clashes so far."}
      </Readout>
    </Viz>
  );
}
