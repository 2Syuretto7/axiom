"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { GraphView, circlePoints, edgeKey, type Edge } from "./graphParts";

/** Lovász 8.4: rebuild the first row of the extended Prüfer code from the second. */
function decode(code: number[], n: number): { top: number[]; bottom: number[] } {
  const bottom = [...code, 0];
  const top: number[] = [];
  for (let k = 0; k < n - 1; k++) {
    let x = 0;
    while (top.includes(x) || bottom.slice(k).includes(x)) x++;
    top.push(x);
  }
  return { top, bottom };
}

/** The code whose digits in base n give the serial number s. */
const fromSerial = (s: number, n: number) => {
  const out: number[] = [];
  for (let i = 0; i < n - 2; i++) {
    out.unshift(s % n);
    s = Math.floor(s / n);
  }
  return out;
};

/** Lovász 8.3 and 8.4: labelled trees and their Prüfer codes; every code gives exactly one tree. */
export function PruferCode() {
  const [n, setN] = useState(7);
  const [s, setS] = useState(0);
  const [k, setK] = useState(0);
  const total = n ** (n - 2);
  const code = fromSerial(Math.min(s, total - 1), n);
  const { top, bottom } = decode(code, n);
  const edges: Edge[] = top.map((t, i) => [t, bottom[i]]);
  const gone = new Set(top.slice(0, k));
  const pos = circlePoints(n, 130, 115, 90);
  return (
    <Viz label="Prüfer codes of labelled trees">
      <Controls>
        <Stepper
          label="vertices n"
          value={n}
          min={3}
          max={8}
          onChange={(v) => {
            setN(v);
            setS(0);
            setK(0);
          }}
        />
        <Stepper
          label={`code number (of ${total})`}
          value={Math.min(s, total - 1) + 1}
          min={1}
          max={total}
          onChange={(v) => {
            setS(v - 1);
            setK(0);
          }}
        />
        <button
          className="viz-button"
          onClick={() => {
            setS(Math.floor(Math.random() * total));
            setK(0);
          }}
        >
          random tree
        </button>
        <Stepper label="leaves removed" value={k} min={0} max={n - 1} onChange={setK} />
      </Controls>
      <GraphView
        pos={pos}
        labels={Array.from({ length: n }, (_, v) => String(v))}
        edges={edges}
        width={260}
        height={230}
        dimEdges={new Set(edges.slice(0, k).map(([a, b]) => edgeKey(a, b)))}
        hotEdges={k < n - 1 ? new Set([edgeKey(edges[k][0], edges[k][1])]) : undefined}
        hotVertices={k < n - 1 ? new Set([top[k]]) : undefined}
        markVertices={gone}
        ariaLabel="the labelled tree with the given Prüfer code"
      />
      <table className="viz-table viz-table-tight">
        <tbody>
          <tr>
            <th>leaf removed</th>
            {top.map((t, i) => (
              <td key={i} className={i === k ? "hot" : undefined}>
                {i <= k ? t : "?"}
              </td>
            ))}
          </tr>
          <tr>
            <th>its father</th>
            {bottom.map((b, i) => (
              <td key={i} className={i === k ? "hot" : undefined}>
                {b}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
      <Readout>
        {`Prüfer code (${code.join(", ")}): ${n - 2} numbers from 0 to ${n - 1}, so there are ${n}^${n - 2} = ${total} codes and as many labelled trees. ${
          k < n - 1
            ? `Step ${k + 1}: the smallest leaf other than 0 is ${top[k]}, the smallest number not removed already and not appearing in the second row from here on. Remove it with its edge to ${bottom[k]}.`
            : "All edges listed; the last father is always the root 0, which is why the code can leave it out."
        }`}
      </Readout>
    </Viz>
  );
}
