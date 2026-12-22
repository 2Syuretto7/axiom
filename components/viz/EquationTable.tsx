"use client";

import { useState } from "react";
import { Controls, Readout, Viz } from "./parts";
import { type GroupKey, group } from "./groups";
import { PickGroup } from "./gparts";

const KEYS: GroupKey[] = ["z6", "s3", "d8", "q8"];

/** Dummit and Foote 1.1, Proposition 2: in the table of a group, ax = b and ya = b have one solution each. */
export function EquationTable() {
  const [key, setKey] = useState<GroupKey>("s3");
  const [[a, b], setPair] = useState<[number, number]>([3, 1]);
  const G = group(key);
  const x = G.mul[G.inv[a]][b];
  const y = G.mul[b][G.inv[a]];
  const N = G.names;
  return (
    <Viz label="solving ax = b in a group table">
      <Controls>
        <PickGroup
          keys={KEYS}
          value={key}
          onChange={(k) => {
            setKey(k);
            setPair([3, 1]);
          }}
        />
      </Controls>
      <div className="gp-scroll">
        <table className="gp-table" aria-label={`The table of ${G.label}; the row is the left factor`}>
          <tbody>
            <tr>
              <th>·</th>
              {N.map((name, j) => (
                <th key={j} style={{ color: j === a || j === x ? "var(--link)" : undefined }}>
                  {name}
                </th>
              ))}
            </tr>
            {N.map((name, i) => (
              <tr key={i}>
                <th style={{ color: i === a || i === y ? "var(--link)" : undefined }}>{name}</th>
                {N.map((_, j) => {
                  const v = G.mul[i][j];
                  const hit = (i === a && j === x) || (j === a && i === y);
                  return (
                    <td key={j} className={hit ? "gp-hit" : undefined} style={{ background: i === a || j === a ? "color-mix(in oklab, var(--link) 14%, transparent)" : undefined, opacity: i === a || j === a ? 1 : 0.55 }}>
                      <button type="button" aria-label={`${name} times ${N[j]} is ${N[v]}. Solve with a = ${name}, b = ${N[v]}`} onClick={() => setPair([i, v])}>
                        {N[v]}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout>
        a = {N[a]}, b = {N[b]}. In the row of a, b appears once, under x = a⁻¹b = {N[x]}. In the column of a, b appears once, beside y = ba⁻¹ = {N[y]}. {x === y ? "Here x = y." : "They differ: the side matters."} Tap any entry to make its row a and its value b. No row or column ever repeats an element.
      </Readout>
    </Viz>
  );
}
