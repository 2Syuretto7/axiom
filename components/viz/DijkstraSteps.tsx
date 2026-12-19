"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { GraphView, edgeKey, type Edge, type Pt } from "./graphParts";

const LABELS = ["a", "b", "c", "d", "e", "z"];
const POS: Pt[] = [[30, 120], [120, 40], [120, 200], [240, 40], [240, 200], [330, 120]];
const EDGES: Edge[] = [[0, 1], [0, 2], [1, 2], [1, 3], [2, 3], [2, 4], [3, 4], [3, 5], [4, 5]];
const W = [4, 2, 1, 5, 8, 10, 2, 6, 3];
const N = LABELS.length;

type State = { S: number[]; L: number[]; prev: number[]; added: number | null };

/** Run Dijkstra's algorithm from a, recording the labels after each vertex joins the distinguished set. */
function run(): State[] {
  const L = new Array(N).fill(Infinity);
  const prev = new Array(N).fill(-1);
  L[0] = 0;
  const S: number[] = [];
  const states: State[] = [{ S: [], L: [...L], prev: [...prev], added: null }];
  while (S.length < N) {
    let u = -1;
    for (let v = 0; v < N; v++) if (!S.includes(v) && (u < 0 || L[v] < L[u])) u = v;
    S.push(u);
    EDGES.forEach(([p, q], i) => {
      const v = p === u ? q : q === u ? p : -1;
      if (v >= 0 && !S.includes(v) && L[u] + W[i] < L[v]) {
        L[v] = L[u] + W[i];
        prev[v] = u;
      }
    });
    states.push({ S: [...S], L: [...L], prev: [...prev], added: u });
  }
  return states;
}

const STATES = run();

/** Rosen 10.6: Dijkstra's algorithm, one iteration at a time. */
export function DijkstraSteps() {
  const [k, setK] = useState(0);
  const st = STATES[k];
  const tree = new Set<string>();
  st.prev.forEach((p, v) => {
    if (p >= 0) tree.add(edgeKey(p, v));
  });
  const pathTo = (v: number) => {
    const out = [v];
    while (st.prev[out[0]] >= 0) out.unshift(st.prev[out[0]]);
    return out.map((x) => LABELS[x]).join(", ");
  };
  return (
    <Viz label="Dijkstra's algorithm">
      <Controls>
        <Stepper label="iteration" value={k} min={0} max={STATES.length - 1} onChange={setK} />
      </Controls>
      <GraphView pos={POS} labels={LABELS} edges={EDGES} width={360} height={240} edgeLabels={W} hotEdges={tree} markVertices={new Set(st.S)} hotVertices={st.added === null ? undefined : new Set([st.added])} ariaLabel="weighted graph with the current shortest path tree highlighted" />
      <table className="viz-table viz-table-tight">
        <thead>
          <tr>
            <th>vertex</th>
            {LABELS.map((l) => (
              <th key={l}>{l}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th>label</th>
            {st.L.map((x, v) => (
              <td key={v} className={st.S.includes(v) ? "hot" : undefined}>
                {x === Infinity ? "∞" : x}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
      <Readout>
        {k === 0
          ? "Start: a has label 0 and every other vertex has label ∞. The distinguished set is empty."
          : `Iteration ${k}: ${LABELS[st.added as number]} has the smallest label outside the set, ${st.L[st.added as number]}, so it joins the distinguished set {${st.S.map((v) => LABELS[v]).join(", ")}} (shaded), and its neighbours' labels are updated. Its label is final: a shortest path is ${pathTo(st.added as number)}.${
              k === STATES.length - 1 ? ` The shortest path from a to z has length ${st.L[5]}.` : ""
            }`}
      </Readout>
    </Viz>
  );
}
