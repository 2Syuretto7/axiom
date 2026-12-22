"use client";

import { useMemo, useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot } from "./plot";

type C = [number, number];
const add = (a: C, b: C): C => [a[0] + b[0], a[1] + b[1]];
const sub = (a: C, b: C): C => [a[0] - b[0], a[1] - b[1]];
const mul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const div = (a: C, b: C): C => {
  const n = b[0] ** 2 + b[1] ** 2;
  return [(a[0] * b[0] + a[1] * b[1]) / n, (a[1] * b[0] - a[0] * b[1]) / n];
};
const letters = "abcd";
const R = 0.8 * 5 ** -0.25;
const special: C[] = [0, 1, 2, 3].map((k) => [Math.round(Math.cos((k * Math.PI) / 2)) * R, Math.round(Math.sin((k * Math.PI) / 2)) * R]);
const start: C[] = [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1]];
const N = 60;

/** The path of t for one letter: out towards a special value, once round it, and back. */
const loop = (letter: string): C[] => {
  const k = letters.indexOf(letter.toLowerCase());
  const at = (r: number, w: number): C => {
    const c = Math.cos((k * Math.PI) / 2);
    const s = Math.sin((k * Math.PI) / 2);
    const z: C = [R - r * Math.cos(w), -r * Math.sin(w)];
    return mul(z, [c, s]);
  };
  const out: C[] = [];
  const small = 0.17;
  for (let i = 1; i <= N / 4; i++) out.push(at(R - ((R - small) * i * 4) / N, 0));
  for (let i = 1; i <= N / 2; i++) out.push(at(small, (4 * Math.PI * i) / N));
  for (let i = 1; i <= N / 4; i++) out.push(at(small + ((R - small) * i * 4) / N, 0));
  return letter === letter.toLowerCase() ? out : [...out.slice(0, -1).reverse(), [0, 0]];
};
/** Follow each root of x⁵ − x + t by Newton's method while t moves a little. */
const follow = (x: C, t: C): C => {
  for (let i = 0; i < 6; i++) {
    const x2 = mul(x, x);
    const x4 = mul(x2, x2);
    const f = add(sub(mul(x4, x), x), t);
    x = sub(x, div(f, sub([5 * x4[0], 5 * x4[1]], [1, 0])));
  }
  return x;
};
const inverse = (w: string) => [...w].reverse().map((c) => (c === c.toLowerCase() ? c.toUpperCase() : c.toLowerCase())).join("");
const comm = (x: string, y: string) => x + y + inverse(x) + inverse(y);

/** Loops of the coefficient t in x⁵ − x + t, and how the five roots change places. */
export function QuinticLoops() {
  const [word, setWord] = useState("a");
  const [pos, setPos] = useState(100);
  const track = useMemo(() => {
    let t: C = [0, 0];
    let roots = start;
    const ts: C[] = [t];
    const rs: C[][] = [roots];
    for (const letter of word)
      for (const next of loop(letter)) {
        for (let j = 1; j <= 3; j++) {
          const s = add(t, [((next[0] - t[0]) * j) / 3, ((next[1] - t[1]) * j) / 3]);
          roots = roots.map((x) => follow(x, s));
        }
        t = next;
        ts.push(t);
        rs.push(roots);
      }
    return { ts, rs };
  }, [word]);
  const last = track.ts.length - 1;
  const i = Math.round((pos / 100) * last);
  const end = track.rs[last].map((x) => start.findIndex((s) => Math.hypot(s[0] - x[0], s[1] - x[1]) < 0.2) + 1);
  const seen = new Set<number>();
  const cycles = [1, 2, 3, 4, 5].flatMap((k) => {
    const c: number[] = [];
    for (let j = k; !seen.has(j) && j > 0; j = end[j - 1]) {
      seen.add(j);
      c.push(j);
    }
    return c.length > 1 ? [`(${c.join(" ")})`] : [];
  });
  const colour = ["currentColor", "var(--link)", "var(--error)", "var(--success)", "orange"];
  const path = (pts: C[], s: { x: (v: number) => number; y: (v: number) => number }) => pts.map((c) => `${s.x(c[0]).toFixed(1)},${s.y(c[1]).toFixed(1)}`).join(" ");
  const set = (w: string) => {
    setWord(w);
    setPos(100);
  };
  const ab = comm("a", "b");
  const cd = comm("b", "c");
  return (
    <Viz label="moving a coefficient, moving the roots">
      <div className="choice" role="group" aria-label="loops" style={{ flexWrap: "wrap" }}>
        {[...letters, ...letters.toUpperCase()].map((c) => (
          <button key={c} type="button" className="choice-option" disabled={word.length >= 24} onClick={() => set(word + c)}>
            {c}
          </button>
        ))}
        <button type="button" className="choice-option" onClick={() => set("")}>
          clear
        </button>
        <button type="button" className="choice-option" onClick={() => set(ab)}>
          commutator [a, b]
        </button>
        <button type="button" className="choice-option" onClick={() => set(comm(ab, cd))}>
          [[a, b], [b, c]]
        </button>
      </div>
      <Controls>
        <Stepper label="position on the path (%)" value={pos} min={0} max={100} step={2} onChange={setPos} />
      </Controls>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: 12 }}>
        <Plot xmin={-1} xmax={1} ymin={-1} ymax={1} width={300} height={300} label="path of the coefficient t">
          {(s) => (
            <>
              <polyline points={path(track.ts.slice(0, i + 1), s)} fill="none" stroke="var(--link)" strokeOpacity={0.7} strokeWidth={1.6} />
              {special.map((c, k) => (
                <g key={k}>
                  <circle cx={s.x(c[0]).toFixed(1)} cy={s.y(c[1]).toFixed(1)} r={3.5} fill="var(--error)" />
                  <text x={(s.x(c[0]) + 9).toFixed(1)} y={(s.y(c[1]) - 7).toFixed(1)} fontSize={13} fill="currentColor">
                    {letters[k]}
                  </text>
                </g>
              ))}
              <circle cx={s.x(track.ts[i][0]).toFixed(1)} cy={s.y(track.ts[i][1]).toFixed(1)} r={5} fill="var(--link)" />
            </>
          )}
        </Plot>
        <Plot xmin={-1.4} xmax={1.4} ymin={-1.4} ymax={1.4} width={300} height={300} label="paths of the five roots">
          {(s) => (
            <>
              {start.map((c, k) => (
                <g key={k}>
                  <polyline points={path(track.rs.slice(0, i + 1).map((r) => r[k]), s)} fill="none" stroke={colour[k]} strokeOpacity={0.5} strokeWidth={1.4} />
                  <circle cx={s.x(c[0])} cy={s.y(c[1])} r={9} fill="none" stroke="currentColor" strokeOpacity={0.4} />
                  <text x={s.x(c[0]) + 12} y={s.y(c[1]) - 8} fontSize={12} fill="currentColor">
                    {k + 1}
                  </text>
                  <circle cx={s.x(track.rs[i][k][0]).toFixed(1)} cy={s.y(track.rs[i][k][1]).toFixed(1)} r={5} fill={colour[k]} />
                </g>
              ))}
            </>
          )}
        </Plot>
      </div>
      <Readout>
        Left the coefficient t, right the roots of x⁵ − x + t. Path: {word || "none"}. {word ? (cycles.length ? `At the end the roots have been permuted by ${cycles.join("")}.` : "At the end every root is back in its place.") : "Press letters to build a path."}{" "}
        {word === ab ? "One layer of roots cannot see this path, but the roots of the equation do." : word === comm(ab, cd) ? "Even two nested layers of roots return to their values on this path, and the roots of the equation still move." : ""}
      </Readout>
    </Viz>
  );
}
