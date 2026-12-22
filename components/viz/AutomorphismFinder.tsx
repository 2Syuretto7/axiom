"use client";

import { useState } from "react";
import { Controls, Readout, Viz } from "./parts";
import { type Group, type GroupKey, centre, conj, generators, group, span } from "./groups";
import { Elements, PickGroup, Row, tint } from "./gparts";

const KEYS: GroupKey[] = ["z8", "z12", "v4", "s3", "d8", "q8"];

/** Extend images of the generators to all of G; null if the result is not a homomorphism. */
function extend(G: Group, gens: number[], to: number[]): number[] | null {
  const f: number[] = Array(G.n).fill(-1);
  f[0] = 0;
  const queue = [0];
  for (let i = 0; i < queue.length; i++)
    for (let k = 0; k < gens.length; k++) {
      const x = G.mul[queue[i]][gens[k]];
      const y = G.mul[f[queue[i]]][to[k]];
      if (f[x] === -1) {
        f[x] = y;
        queue.push(x);
      } else if (f[x] !== y) return null;
    }
  return f;
}

/** Dummit and Foote 4.4: an automorphism is settled by where the generators go. Find them all. */
export function AutomorphismFinder() {
  const [key, setKey] = useState<GroupKey>("d8");
  const [to, setTo] = useState<number[]>([3, 5]);
  const G = group(key);
  const gens = generators(G, G.names.map((_, i) => i));
  const f = extend(G, gens, to);
  const auto = f && new Set(f).size === G.n ? f : null;
  const every: number[][] = [];
  for (let a = 0; a < G.n; a++)
    for (let b = 0; b < (gens.length > 1 ? G.n : 1); b++) {
      const h = extend(G, gens, gens.length > 1 ? [a, b] : [a]);
      if (h && new Set(h).size === G.n) every.push(h);
    }
  const inner = auto && G.names.findIndex((_, g) => auto.every((y, x) => conj(G, g, x) === y));
  const wrongOrder = gens.findIndex((g, i) => G.ord[g] % G.ord[to[i]] !== 0);
  const name = (g: number) => G.names[g];
  return (
    <Viz label="where can the generators go?">
      <Controls>
        <PickGroup keys={KEYS} value={key} onChange={(k) => {
          setKey(k);
          setTo(generators(group(k), group(k).names.map((_, i) => i)));
        }} />
      </Controls>
      {gens.map((g, i) => (
        <Row key={g} label={`Send ${name(g)}, of order ${G.ord[g]}, to`}>
          <Elements G={G} label={`image of ${name(g)}`} on={(x) => x === to[i]} pick={(x) => setTo((t) => t.map((y, j) => (j === i ? x : y)))} colour={(x) => (every.some((h) => h[g] === x) ? "color-mix(in oklab, var(--link) 18%, transparent)" : undefined)} />
        </Row>
      ))}
      {auto && (
        <div className="gp-scroll">
          <table className="gp-table">
            <tbody>
              <tr>
                <th>x</th>
                {G.names.map((x, i) => (
                  <td key={i} style={{ background: tint(G.ord[i], 13) }}>
                    {x}
                  </td>
                ))}
              </tr>
              <tr>
                <th>α(x)</th>
                {auto.map((y, i) => (
                  <td key={i} className={y !== i ? "gp-hit" : undefined} style={{ background: tint(G.ord[y], 13) }}>
                    {name(y)}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
      <Readout>
        {auto
          ? `This extends to an automorphism, and it keeps the order of every element (the background colours). ${inner! >= 0 ? `It is inner: conjugation by ${name(inner!)}.` : "No conjugation does this: it is an outer automorphism."}`
          : f
            ? `This is a homomorphism, but its image has only ${span(G, to).length} elements, so it is not an automorphism.`
            : wrongOrder >= 0
              ? `Impossible: ${name(gens[wrongOrder])} has order ${G.ord[gens[wrongOrder]]}, but ${name(to[wrongOrder])} has order ${G.ord[to[wrongOrder]]}.`
              : "The orders are allowed, but the relations between the generators break, so there is no such homomorphism."}{" "}
        {G.label} has {every.length} automorphisms, of which {G.n}/{centre(G).length} = {G.n / centre(G).length} {G.n === centre(G).length ? "is" : "are"} inner. Tinted images are possible ones.
      </Readout>
    </Viz>
  );
}
