"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Stage, f as fm } from "./geo";
import { curve } from "./plot";

type Kind = "line" | "cube" | "half" | "square" | "recip";
const KINDS: Record<Kind, { name: string; f: (x: number) => number; lo: number; hi: number; inv?: string }> = {
  line: { name: "2x − 1", f: (x) => 2 * x - 1, lo: -6, hi: 6, inv: "(x + 1)/2" },
  cube: { name: "x³/4", f: (x) => x ** 3 / 4, lo: -6, hi: 6, inv: "∛(4x)" },
  half: { name: "x² on x ≥ 0", f: (x) => (x >= 0 ? x * x : NaN), lo: 0, hi: 6, inv: "√x" },
  square: { name: "x² on all of ℝ", f: (x) => x * x, lo: -6, hi: 6 },
  recip: { name: "1/x", f: (x) => (x === 0 ? NaN : 1 / x), lo: -6, hi: 6, inv: "1/x (itself)" },
};

/** A graph, its mirror image in y = x, and a point P with its image P′. */
export function InverseMirror() {
  const [kind, setKind] = useState<Kind>("cube");
  const [t, setT] = useState(1.5);
  const K = KINDS[kind];
  const pick = (k: Kind) => {
    setKind(k);
    if (k === "half" && t < 0) setT(1);
    if (k === "recip" && t === 0) setT(1);
  };
  const y = K.f(t);
  const ok = Number.isFinite(y) && Math.abs(y) <= 6.5;
  const pts: string[] = [];
  for (let i = 0; i <= 600; i++) {
    const u = -6 + (12 * i) / 600;
    const v = K.f(u);
    if (!Number.isFinite(v) || Math.abs(v) > 6.5 || (kind === "recip" && Math.abs(u) < 0.15)) {
      pts.push("|");
      continue;
    }
    pts.push(`${u},${v}`);
  }
  const twin = kind === "square" && t !== 0 ? -t : null;
  const valid = (n: number) => (kind === "half" ? n >= 0 : kind === "recip" ? n !== 0 : true);
  return (
    <Viz>
      <Controls>
        <Choice label="Function" value={kind} onChange={pick} options={(Object.keys(KINDS) as Kind[]).map((k) => ({ value: k, label: `f(x) = ${KINDS[k].name}` }))} />
      </Controls>
      <Controls>
        <Stepper
          label="P at x ="
          value={t}
          min={K.lo}
          max={K.hi}
          step={0.25}
          onChange={(n) => setT(valid(n) ? n : n > t ? 0.25 : -0.25)}
          format={(n) => fm(n)}
        />
      </Controls>
      <Stage xmin={-6} xmax={6} ymin={-6} ymax={6} width={420} grid axes label={`Graph of f(x) = ${K.name} and its reflection in y = x. P is (${fm(t)}, ${fm(y)}) and P′ is (${fm(y)}, ${fm(t)}).`}>
        {(s) => {
          let mirror = "";
          let pen = false;
          for (const p of pts) {
            if (p === "|") {
              pen = false;
              continue;
            }
            const [u, v] = p.split(",").map(Number);
            mirror += `${pen ? "L" : "M"}${s.x(v).toFixed(2)} ${s.y(u).toFixed(2)} `;
            pen = true;
          }
          return (
            <>
              <line x1={s.x(-6)} y1={s.y(-6)} x2={s.x(6)} y2={s.y(6)} stroke="currentColor" strokeDasharray="6 5" opacity={0.5} />
              <path d={curve(K.f, -6, 6, s, 600, 6.5, 4)} fill="none" stroke="var(--link)" strokeWidth={2.5} />
              <path d={mirror} fill="none" stroke={kind === "square" ? "var(--error)" : "var(--success)"} strokeWidth={2.5} />
              {ok ? (
                <>
                  <line x1={s.x(t)} y1={s.y(y)} x2={s.x(y)} y2={s.y(t)} stroke="currentColor" strokeDasharray="3 3" opacity={0.6} />
                  {twin !== null ? (
                    <>
                      <line x1={s.x(-6)} x2={s.x(6)} y1={s.y(y)} y2={s.y(y)} stroke="var(--error)" strokeDasharray="4 4" />
                      <circle cx={s.x(twin)} cy={s.y(y)} r={5} fill="var(--error)" />
                    </>
                  ) : null}
                  <circle cx={s.x(t)} cy={s.y(y)} r={6} fill="var(--link)" />
                  <text x={s.x(t) + 10} y={s.y(y) - 8} className="geo-label">
                    P
                  </text>
                  <circle cx={s.x(y)} cy={s.y(t)} r={6} fill={kind === "square" ? "var(--error)" : "var(--success)"} />
                  <text x={s.x(y) + 10} y={s.y(t) - 8} className="geo-label">
                    P′
                  </text>
                </>
              ) : null}
            </>
          );
        }}
      </Stage>
      <p className="mono-line">
        P = ({fm(t)}, {fm(y)}) · P′ = ({fm(y)}, {fm(t)}) · {K.inv ? <span className="hot">f⁻¹(x) = {K.inv}</span> : <span className="tone-c">no inverse</span>}
      </p>
      <Readout>
        {kind === "square"
          ? twin !== null
            ? `The horizontal line at height ${fm(y)} meets the graph at x = ${fm(t)} and x = ${fm(twin)}, so the mirror image has two points above x = ${fm(y)}: it is not the graph of a function.`
            : "At the vertex only one input gives 0, but every other height is reached twice. Move P."
          : `Swapping the coordinates of P reflects it in y = x. As P runs along f, P′ runs along the graph of the inverse${kind === "recip" ? ", which is the same curve: 1/x undoes itself" : ""}.`}
      </Readout>
    </Viz>
  );
}
