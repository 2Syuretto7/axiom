"use client";

import { useState } from "react";
import { Controls, Readout, Viz } from "./parts";
import { type GroupKey, group } from "./groups";
import { Act, Elements, PickGroup, Row, tint } from "./gparts";

const KEYS: GroupKey[] = ["s4", "a4", "d12", "q8", "z12"];
const FIRST: Partial<Record<GroupKey, string[]>> = { s4: ["(1 2)", "(1 2 3 4)"], a4: ["(1 2 3)"], d12: ["s", "sr"], q8: ["i"], z12: ["8"] };
const start = (k: GroupKey) => FIRST[k]!.map((x) => group(k).names.indexOf(x)).filter((g) => g > 0);

/** Dummit and Foote 2.4, Proposition 9: ⟨A⟩ grown from the bottom up, one letter at a time. */
export function WordGrowth() {
  const [key, setKey] = useState<GroupKey>("s4");
  const [gens, setGens] = useState<number[]>(() => start("s4"));
  const [step, setStep] = useState(1);
  const G = group(key);
  const length = new Map<number, { l: number; w: number[] }>([[0, { l: 0, w: [] }]]);
  const letters = [...new Set(gens.flatMap((g) => [g, G.inv[g]]))];
  const queue = [0];
  for (let i = 0; i < queue.length; i++)
    for (const g of letters) {
      const x = G.mul[queue[i]][g];
      if (length.has(x)) continue;
      const { l, w } = length.get(queue[i])!;
      length.set(x, { l: l + 1, w: [...w, g] });
      queue.push(x);
    }
  const longest = Math.max(...[...length.values()].map((x) => x.l));
  const now = Math.min(step, longest);
  const layers = Array.from({ length: now + 1 }, (_, l) => queue.filter((x) => length.get(x)!.l === l));
  const reached = layers.flat().length;
  const last = queue.filter((x) => length.get(x)!.l === now).at(-1)!;
  const toggle = (g: number) => {
    if (g === 0) return;
    setGens((s) => (s.includes(g) ? s.filter((x) => x !== g) : [...s, g]));
    setStep(1);
  };
  return (
    <Viz label="growing a subgroup from words">
      <Controls>
        <PickGroup
          keys={KEYS}
          value={key}
          onChange={(k) => {
            setKey(k);
            setGens(start(k));
            setStep(1);
          }}
        />
        <Act onClick={() => setStep(now + 1)} disabled={now >= longest}>
          Allow words one letter longer
        </Act>
        <Act onClick={() => setStep(longest)} disabled={now >= longest}>
          Grow to the end
        </Act>
      </Controls>
      <Row label={`Tap to choose the set A in ${G.label}`}>
        <Elements G={G} label="generators" pick={toggle} on={(g) => gens.includes(g)} colour={(g) => (length.has(g) && length.get(g)!.l <= now ? tint(length.get(g)!.l, longest + 2) : undefined)} />
      </Row>
      {layers.map((layer, l) => (
        <Row key={l} label={l === 0 ? "the empty word" : `new with ${l} ${l === 1 ? "letter" : "letters"}`}>
          <Elements G={G} label={`length ${l}`} items={layer} colour={() => tint(l, longest + 2)} />
        </Row>
      ))}
      <Readout>
        {gens.length ? `A = {${gens.map((g) => G.names[g]).join(", ")}}. ` : "A is empty, so ⟨A⟩ is trivial. "}
        Words of up to {now} {now === 1 ? "letter" : "letters"} reach {reached} {reached === 1 ? "element" : "elements"}. {now > 0 && length.get(last)!.w.length > 1 ? `For example ${G.names[last]} = ${length.get(last)!.w.map((g) => G.names[g]).join(" · ")}. ` : ""}
        {now >= longest ? `Nothing new appears after that, so |⟨A⟩| = ${length.size}${length.size === G.n ? `: A generates ${G.label}.` : `, and ${length.size} divides ${G.n}.`}` : "Keep going: there is more."}
      </Readout>
    </Viz>
  );
}
