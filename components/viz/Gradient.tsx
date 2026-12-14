"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { FullLine, Handle, Label, Seg, Stage, f, type Pt } from "./geo";

function frac(num: number, den: number): string {
  if (den === 0) return "undefined";
  const g = (a: number, b: number): number => (b === 0 ? Math.abs(a) : g(b, a % b));
  const k = g(Math.round(num), Math.round(den)) || 1;
  let p = num / k;
  let q = den / k;
  if (q < 0) {
    p = -p;
    q = -q;
  }
  return q === 1 ? f(p) : `${f(p)}/${f(q)}`;
}

/** A line through two grid points: the same gradient from every triangle, and the perpendicular's gradient. */
export function Gradient() {
  const [P, setP] = useState<Pt>({ x: -3, y: -2 });
  const [Q, setQ] = useState<Pt>({ x: 1, y: 1 });
  const [show, setShow] = useState<"line" | "perp">("line");
  const dx = Q.x - P.x;
  const dy = Q.y - P.y;
  const m = dx !== 0 ? dy / dx : NaN;
  const c = dx !== 0 ? P.y - m * P.x : NaN;
  const grid = (p: Pt) => ({ x: Math.round(p.x), y: Math.round(p.y) });
  const keepQ = (p: Pt) => {
    const g = grid(p);
    return g.x === P.x && g.y === P.y ? { x: g.x + 1, y: g.y } : g;
  };
  const keepP = (p: Pt) => {
    const g = grid(p);
    return g.x === Q.x && g.y === Q.y ? { x: g.x - 1, y: g.y } : g;
  };
  // A second gradient triangle elsewhere on the line, bigger if it fits on the grid: from S to R.
  const inside = (p: Pt) => Math.abs(p.x) <= 6 && Math.abs(p.y) <= 5;
  const candidates: [Pt, Pt][] = [2, 1.5, 1].flatMap((t): [Pt, Pt][] => [
    [Q, { x: Q.x + t * dx, y: Q.y + t * dy }],
    [{ x: P.x - t * dx, y: P.y - t * dy }, P],
  ]);
  const second = candidates.find(([u, v]) => inside(u) && inside(v));
  const perpEnd: Pt = { x: P.x - dy, y: P.y + dx };
  const eq =
    dx === 0
      ? `x = ${f(P.x)}`
      : dy === 0
        ? `y = ${f(P.y)}`
        : `y = ${dy === dx ? "" : dy === -dx ? "−" : frac(dy, dx).includes("/") ? `(${frac(dy, dx)})` : frac(dy, dx)}x${c === 0 ? "" : ` ${c < 0 ? "−" : "+"} ${frac(Math.abs(P.y * dx - dy * P.x), Math.abs(dx))}`}`;
  // ax + by = k with whole numbers: dy·x − dx·y = dy·P.x − dx·P.y.
  const general = `${f(dy)}x ${-dx < 0 ? "−" : "+"} ${f(Math.abs(dx))}y = ${f(dy * P.x - dx * P.y)}`;
  return (
    <Viz>
      <Controls>
        <Choice
          label="Show"
          value={show}
          onChange={setShow}
          options={[
            { value: "line", label: "Gradient" },
            { value: "perp", label: "Perpendicular" },
          ]}
        />
      </Controls>
      <Stage xmin={-7} xmax={7} ymin={-6} ymax={6} width={460} grid axes label={`The line through P (${P.x}, ${P.y}) and Q (${Q.x}, ${Q.y}) has ${dx === 0 ? "no gradient: it is vertical" : `gradient ${frac(dy, dx)}`}; its equation is ${eq}.`}>
        {(s) => (
          <>
            <FullLine a={P} b={Q} s={s} cls="tone-a" width={2} />
            {dx !== 0 && dy !== 0 ? (
              <>
                <Seg a={P} b={{ x: Q.x, y: P.y }} s={s} cls="tone-b" width={2} />
                <Seg a={{ x: Q.x, y: P.y }} b={Q} s={s} cls="tone-c" width={2} />
                <Label p={{ x: (P.x + Q.x) / 2, y: P.y }} s={s} cls="tone-b" dy={dy > 0 ? 15 : -7}>
                  {f(dx)}
                </Label>
                <Label p={{ x: Q.x, y: (P.y + Q.y) / 2 }} s={s} cls="tone-c" dx={dx > 0 ? 14 : -14}>
                  {f(dy)}
                </Label>
                {show === "line" ? (
                  <>
                    {second ? (
                      <>
                        <Seg a={second[0]} b={{ x: second[1].x, y: second[0].y }} s={s} cls="tone-b" width={1.5} dash="4 3" />
                        <Seg a={{ x: second[1].x, y: second[0].y }} b={second[1]} s={s} cls="tone-c" width={1.5} dash="4 3" />
                      </>
                    ) : null}
                  </>
                ) : null}
              </>
            ) : null}
            {show === "perp" ? <FullLine a={P} b={perpEnd} s={s} cls="tone-e" width={2} /> : null}
            <Handle p={P} s={s} name="P" onMove={setP} constrain={keepP} step={1} snap={1} labelOffset={{ x: -12, y: -8 }} />
            <Handle p={Q} s={s} name="Q" onMove={setQ} constrain={keepQ} step={1} snap={1} />
          </>
        )}
      </Stage>
      <p className="mono-line">
        gradient = rise ÷ run = {f(dy)} ÷ {f(dx)} = <span className="hot">{dx === 0 ? "undefined" : frac(dy, dx)}</span>
      </p>
      <p className="mono-line">
        {eq} · {general}
      </p>
      {show === "perp" ? (
        <p className="mono-line">
          <span className="tone-e">perpendicular gradient = {dy === 0 ? "undefined" : frac(-dx, dy)}</span>
          {dx !== 0 && dy !== 0 ? <> · product = {f(m * (-dx / dy))}</> : null}
        </p>
      ) : null}
      <Readout>
        {show === "line"
          ? dx === 0
            ? "The line is vertical: the run is 0, so there is no gradient, and the equation is x = constant."
            : second ? `Any two points of the line give the same rise over run: the dashed triangle elsewhere on the line is similar, so it gives ${frac(dy, dx)} again.` : `Any two points of the line give the same rise over run, ${frac(dy, dx)}.`
          : dx === 0 || dy === 0
            ? "One line is horizontal and the other vertical: perpendicular, though only one has a gradient."
            : `The perpendicular through P turns the gradient triangle a quarter turn: rise and run swap and one changes sign, so the gradients multiply to −1.`}
      </Readout>
    </Viz>
  );
}
