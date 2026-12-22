"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { type Verdict, verdict } from "./sylow";
import { tap, tint } from "./gparts";

const TOOLS: Record<Verdict["tool"], string> = {
  prime: "prime: simple",
  power: "prime power: centre",
  alone: "some nₚ = 1",
  odd: "twice an odd number",
  index: "index too small",
  count: "too many elements",
  open: "needs more work",
};
const ORDER = Object.keys(TOOLS) as Verdict["tool"][];
const REAL: Record<number, string> = { 60: "A₅", 168: "GL₃(𝔽₂)" };

/** Dummit and Foote 6.2: which argument disposes of which order, for every order up to 200. */
export function SimpleOrders() {
  const [n, setN] = useState(120);
  const [focus, setFocus] = useState<Verdict["tool"] | "all">("all");
  const all = Array.from({ length: 199 }, (_, i) => ({ n: i + 2, v: verdict(i + 2) }));
  const v = verdict(n);
  const count = (t: Verdict["tool"]) => all.filter((x) => x.v.tool === t).length;
  const open = all.filter((x) => x.v.tool === "open").map((x) => x.n);
  return (
    <Viz label="hunting for simple groups up to order 200">
      <Controls>
        <Choice label="Argument" value={focus} onChange={setFocus} options={[{ value: "all" as const, label: "all" }, ...ORDER.map((value) => ({ value, label: `${TOOLS[value]} (${count(value)})` }))]} />
      </Controls>
      <svg viewBox="0 0 600 306" width={600} height={306} role="group" aria-label="The orders 2 to 200, coloured by the argument that settles them">
        {all.map(({ n: k, v: w }) => {
          const [x, y] = [((k - 1) % 20) * 30, Math.floor((k - 1) / 20) * 30];
          const on = focus === "all" || focus === w.tool;
          return (
            <g key={k} {...tap(`${k}: ${TOOLS[w.tool]}`, () => setN(k), k === n)} opacity={on ? 1 : 0.18}>
              <rect x={x + 1} y={y + 1} width={28} height={28} fill={w.tool === "open" ? "var(--error)" : tint(ORDER.indexOf(w.tool), 6, w.tool === "prime" ? 0.12 : 0.4)} fillOpacity={w.tool === "open" ? 0.75 : 1} stroke={k === n ? "var(--link)" : "none"} strokeWidth={3} />
              <text x={x + 15} y={y + 19} textAnchor="middle" fontSize={11} fill={w.tool === "open" ? "var(--canvas)" : "currentColor"}>
                {k}
              </text>
            </g>
          );
        })}
      </svg>
      <Readout>
        Order {n}: {v.text} {v.tool === "open" ? (REAL[n] ? `Rightly so: ${REAL[n]} is simple of this order.` : "The sharper tools of this lesson are needed, and they show that no simple group has this order.") : ""} The quick arguments leave only {open.join(", ")}. Two of those survive every tool: 60 and 168.
      </Readout>
    </Viz>
  );
}
