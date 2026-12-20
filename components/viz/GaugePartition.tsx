"use client";

import { useMemo, useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Key = "constant" | "abbott" | "half" | "thirds";

type Gauge = { name: string; delta: (x: number) => number; special: number[]; note: string };

const GAUGES: Record<Key, Gauge> = {
  constant: {
    name: "δ(x) = 0.15",
    delta: () => 0.15,
    special: [],
    note: "A constant gauge only asks for pieces of length at most 2δ around their tags: this is the ordinary Riemann fineness.",
  },
  abbott: {
    name: "δ(0) = 1/4, δ(x) = x/3",
    delta: (x) => (x === 0 ? 0.25 : x / 3),
    special: [0],
    note: "For t > 0 the interval [t − t/3, t + t/3] never reaches 0, so the piece containing 0 must have 0 as its tag (Abbott exercise 8.1.6, Bartle and Sherbert Example 5.5.4(c)).",
  },
  half: {
    name: "δ(1/2) = 0.01, δ(x) = |x − 1/2|/2",
    delta: (x) => (x === 0.5 ? 0.01 : Math.abs(x - 0.5) / 2),
    special: [0.5],
    note: "Away from 1/2 the gauge shrinks as x approaches 1/2, so 1/2 is forced to be a tag, and the pieces tagged at 1/2 have total length at most 0.02 (Bartle and Sherbert exercise 10.1.10).",
  },
  thirds: {
    name: "forces 1/3 and 2/3 as tags",
    delta: (x) => {
      const d = Math.min(Math.abs(x - 1 / 3), Math.abs(x - 2 / 3));
      return d < 1e-12 ? 0.02 : d / 2;
    },
    special: [1 / 3, 2 / 3],
    note: "Halving the distance to the nearest of 1/3 and 2/3 forces both points to be tags (Bartle and Sherbert exercise 10.1.11).",
  },
};

type Piece = { a: number; b: number; t: number | null };

const fits = (g: Gauge, a: number, b: number, t: number) => t >= a && t <= b && t - g.delta(t) <= a + 1e-12 && b <= t + g.delta(t) + 1e-12;

function findTag(g: Gauge, a: number, b: number): number | null {
  const cands = [...g.special.filter((s) => s >= a && s <= b), (a + b) / 2, a, b, a + (b - a) * (Math.SQRT2 - 1)];
  for (const t of cands) if (fits(g, a, b, t)) return t;
  return null;
}

/** Run the bisection proof of Cousin's lemma, recording the state after each round. */
function rounds(g: Gauge, maxRounds: number): Piece[][] {
  const out: Piece[][] = [];
  let pending: { a: number; b: number }[] = [{ a: 0, b: 1 }];
  const settled: Piece[] = [];
  for (let r = 0; r <= maxRounds; r++) {
    const next: { a: number; b: number }[] = [];
    for (const { a, b } of pending) {
      const t = findTag(g, a, b);
      if (t !== null) settled.push({ a, b, t });
      else {
        const m = (a + b) / 2;
        next.push({ a, b: m }, { a: m, b });
      }
    }
    pending = next;
    out.push([...settled, ...pending.map((p) => ({ ...p, t: null }))].sort((p, q) => p.a - q.a));
    if (pending.length === 0) break;
  }
  return out;
}

/** Bartle and Sherbert 5.5.5, Abbott 8.1.5: every gauge on [0, 1] has a δ-fine tagged partition, found by bisecting whatever piece cannot yet be tagged. */
export function GaugePartition() {
  const [key, setKey] = useState<Key>("abbott");
  const [round, setRound] = useState(0);
  const g = GAUGES[key];
  const all = useMemo(() => rounds(g, 14), [g]);
  const r = Math.min(round, all.length - 1);
  const pieces = all[r];
  const done = pieces.every((p) => p.t !== null);
  const N = 600;
  const xs = Array.from({ length: N + 1 }, (_, i) => i / N);
  const ys = xs.map((x) => Math.min(g.delta(x), 0.4));
  const top = 0.42;
  const band = -0.12;
  const tags = pieces.filter((p) => p.t !== null).map((p) => p.t as number);
  return (
    <Viz label="building a gauge-fine partition by bisection">
      <Controls>
        <Choice
          label="Gauge"
          value={key}
          onChange={(k) => {
            setKey(k);
            setRound(0);
          }}
          options={(Object.keys(GAUGES) as Key[]).map((k) => ({ value: k, label: GAUGES[k].name }))}
        />
        <Stepper label="round" value={r} min={0} max={all.length - 1} onChange={setRound} />
      </Controls>
      <p className="mono-line">
        {pieces.length} pieces · {pieces.filter((p) => p.t === null).length} still untagged ·{" "}
        <span className="hot">{done ? "δ-fine partition found" : "keep bisecting"}</span>
      </p>
      <Plot xmin={0} xmax={1} ymin={-0.2} ymax={top} width={520} height={290} label={`The gauge ${g.name} on [0, 1], with the pieces after round ${r} of bisection drawn below the axis.`}>
        {(s) => (
          <>
            <polyline points={xs.map((x, i) => `${s.x(x)},${s.y(ys[i])}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={1.4} />
            {pieces.map((p, i) => (
              <g key={i}>
                <rect
                  x={s.x(p.a) + 0.5}
                  y={s.y(band + 0.04)}
                  width={Math.max(s.x(p.b) - s.x(p.a) - 1, 0.5)}
                  height={s.y(band - 0.04) - s.y(band + 0.04)}
                  fill={p.t === null ? "var(--error)" : i % 2 === 0 ? "var(--success)" : "var(--link)"}
                  opacity={p.t === null ? 0.35 : 0.3}
                />
                {p.t !== null ? (
                  <>
                    <circle cx={s.x(p.t)} cy={s.y(band)} r={3} fill="currentColor" />
                    <line x1={s.x(Math.max(0, p.t - g.delta(p.t)))} x2={s.x(Math.min(1, p.t + g.delta(p.t)))} y1={s.y(band - 0.06)} y2={s.y(band - 0.06)} stroke="currentColor" opacity={0.35} />
                  </>
                ) : null}
              </g>
            ))}
          </>
        )}
      </Plot>
      <table className="viz-table viz-table-tight">
        <tbody>
          <tr>
            <th>tags so far</th>
            <td>
              {tags
                .slice(0, 12)
                .map((t) => fmt(t, 4))
                .join(", ")}
              {tags.length > 12 ? ", ..." : ""}
            </td>
          </tr>
        </tbody>
      </table>
      <Readout>
        {`The blue curve is the gauge (cut off at 0.4). Each round looks at every untagged piece (red): if some point t of the piece has the whole piece inside [t − δ(t), t + δ(t)], it becomes a tagged piece; otherwise it is cut in half. If this went on for ever, the nested untagged halves would close down on a point ξ, and once their length is below δ(ξ) the piece containing ξ could be tagged at ξ, a contradiction. ${g.note}`}
      </Readout>
    </Viz>
  );
}
