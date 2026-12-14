"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

type Op = "add" | "subtract";

function term(coef: number, unit: string, first: boolean) {
  if (coef === 0) return "";
  const sign = coef < 0 ? (first ? "−" : " − ") : first ? "" : " + ";
  const size = Math.abs(coef);
  return `${sign}${unit && size === 1 ? "" : size}${unit}`;
}

function show(p: number, q: number) {
  const s = term(p, "x", true) + term(q, "", p === 0);
  return s || "0";
}

function Tiles({ n, kind }: { n: number; kind: "x" | "1" }) {
  return (
    <>
      {Array.from({ length: Math.abs(n) }, (_, i) => (
        <span key={i} className={`tile tile-${kind} ${n < 0 ? "neg" : ""}`} />
      ))}
    </>
  );
}

export function AlgebraTiles({ p: p0 = "3", q: q0 = "2", r: r0 = "-1", s: s0 = "4" }: Record<string, string>) {
  const [p, setP] = useState(Number(p0));
  const [q, setQ] = useState(Number(q0));
  const [r, setR] = useState(Number(r0));
  const [s, setS] = useState(Number(s0));
  const [op, setOp] = useState<Op>("add");
  const sign = op === "add" ? 1 : -1;
  const r2 = sign * r;
  const s2 = sign * s;
  const X = p + r2;
  const U = q + s2;
  const pairsX = p * r2 < 0 ? Math.min(Math.abs(p), Math.abs(r2)) : 0;
  const pairsU = q * s2 < 0 ? Math.min(Math.abs(q), Math.abs(s2)) : 0;

  return (
    <Viz>
      <Controls>
        <Stepper label="x in first" value={p} min={-5} max={5} onChange={setP} format={fmt} />
        <Stepper label="number in first" value={q} min={-5} max={5} onChange={setQ} format={fmt} />
      </Controls>
      <Controls>
        <Choice<Op> label="Operation" value={op} onChange={setOp} options={[{ value: "add", label: "Add" }, { value: "subtract", label: "Subtract" }]} />
      </Controls>
      <Controls>
        <Stepper label="x in second" value={r} min={-5} max={5} onChange={setR} format={fmt} />
        <Stepper label="number in second" value={s} min={-5} max={5} onChange={setS} format={fmt} />
      </Controls>
      <p className="mono-line">
        ({show(p, q)}) {op === "add" ? "+" : "−"} ({show(r, s)})
        {op === "subtract" ? <> = ({show(p, q)}) + ({show(r2, s2)})</> : null}
      </p>
      <div className="tile-rows" role="img" aria-label={`Tiles: ${p} and ${r2} x-strips, ${q} and ${s2} unit squares`}>
        <div className="tile-row">
          <Tiles n={p} kind="x" />
          <span className="tile-gap" />
          <Tiles n={r2} kind="x" />
        </div>
        <div className="tile-row">
          <Tiles n={q} kind="1" />
          <span className="tile-gap" />
          <Tiles n={s2} kind="1" />
        </div>
      </div>
      <p className="mono-line">
        = <span className="hot">{show(X, U)}</span>
      </p>
      <Readout>
        Long strips are x, small squares are 1, and red tiles are negative. {op === "subtract" ? "Subtracting the second expression flips the colour of every one of its tiles. " : ""}
        {pairsX + pairsU > 0 ? `A red tile and a plain tile of the same shape make zero, and ${pairsX + pairsU} such pair${pairsX + pairsU === 1 ? "" : "s"} cancel. ` : ""}
        Strips only combine with strips, and squares with squares: {fmt(p)} + {r2 < 0 ? `(${fmt(r2)})` : r2} = {fmt(X)} strips, {fmt(q)} + {s2 < 0 ? `(${fmt(s2)})` : s2} = {fmt(U)} squares.
      </Readout>
    </Viz>
  );
}
