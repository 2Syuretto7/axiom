"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { type Group, type GroupKey, type Sub, all, asGroup, centre, commutators, group, identify, quotient, same } from "./groups";
import { Elements, PickGroup, tint } from "./gparts";

const KEYS: GroupKey[] = ["s3", "a4", "s4", "d8", "q8", "d12", "d16", "heis", "a5"];
type Kind = "upper" | "lower" | "derived";

function series(G: Group, kind: Kind): Sub[] {
  const out: Sub[] = [kind === "upper" ? [0] : all(G)];
  for (;;) {
    const last = out[out.length - 1];
    let next: Sub;
    if (kind === "upper") {
      // g is in the next term when its commutator with every x falls into the last one.
      const inside = new Set(last);
      next = all(G).filter((g) => all(G).every((x) => inside.has(G.mul[G.mul[G.inv[g]][G.inv[x]]][G.mul[g][x]])));
    } else next = commutators(G, kind === "lower" ? all(G) : last, last);
    if (same(next, last)) return out;
    out.push(next);
  }
}
/** The factor A/B, named, for B normal in A. */
function factor(G: Group, A: Sub, B: Sub): string {
  const H = asGroup(G, A);
  const Q = B.length === 1 ? H : quotient(H, B.map((b) => A.indexOf(b)));
  return centre(Q).length === Q.n || Q.n <= 24 ? identify(Q) : `order ${Q.n}`;
}

/** Dummit and Foote 6.1: the upper central, lower central and derived series, layer by layer. */
export function GroupSeries({ start = "upper" }: Record<string, string>) {
  const [key, setKey] = useState<GroupKey>(start === "derived" ? "s4" : "d16");
  const [kind, setKind] = useState<Kind>(start as Kind);
  const [k, setK] = useState(9);
  const G = group(key);
  const S = series(G, kind);
  const shown = Math.min(k, S.length - 1);
  const now = S.slice(0, shown + 1);
  const term = (i: number) => (kind === "upper" ? `Z${"₀₁₂₃₄₅"[i]}` : kind === "lower" ? `G${"⁰¹²³⁴⁵"[i]}` : `G⁽${"⁰¹²³⁴⁵"[i]}⁾`);
  const end = S[S.length - 1];
  const done = kind === "upper" ? end.length === G.n : end.length === 1;
  const layer = (g: number) => (kind === "upper" ? now.findIndex((T) => T.includes(g)) : now.length - 1 - [...now].reverse().findIndex((T) => T.includes(g)));
  const word = kind === "derived" ? "solvable" : "nilpotent";
  return (
    <Viz label="does the series reach the end?">
      <Controls>
        <PickGroup keys={KEYS} value={key} onChange={(v) => {
          setKey(v);
          setK(9);
        }} />
        <Choice label="Series" value={kind} onChange={(v) => {
          setKind(v);
          setK(9);
        }} options={[{ value: "upper", label: "upper central" }, { value: "lower", label: "lower central" }, { value: "derived", label: "derived" }]} />
        <Stepper label="terms" value={shown} min={0} max={S.length - 1} onChange={setK} />
      </Controls>
      <Elements G={G} label={G.label} dim={(g) => layer(g) < 0} colour={(g) => (layer(g) < 0 ? undefined : tint(layer(g), S.length + 1, 0.42))} />
      <p className="mono-line">
        {now.map((T, i) => (
          <span key={i}>
            {i > 0 && (kind === "upper" ? " < " : " > ")}
            <span style={{ background: tint(i, S.length + 1, 0.42), padding: "2px 6px" }}>
              {term(i)} of order {T.length}
            </span>
          </span>
        ))}
      </p>
      <Readout>
        {now.length > 1 ? `The steps have quotients ${now.slice(1).map((T, i) => (kind === "upper" ? factor(G, T, now[i]) : factor(G, now[i], T))).join(", ")}. ` : ""}
        {shown < S.length - 1 ? "Add a term to go on." : done ? `The series reaches ${kind === "upper" ? "G" : "1"} in ${S.length - 1} ${S.length === 2 ? "step" : "steps"}, so ${G.label} is ${word}, ${kind === "derived" ? "of derived length" : "of class"} ${S.length - 1}.` : `The next term is the same again. The series is stuck at order ${end.length}, so ${G.label} is not ${word}.${kind === "derived" ? "" : key === "a5" ? "" : " Try the derived series on it."}`}
      </Readout>
    </Viz>
  );
}
