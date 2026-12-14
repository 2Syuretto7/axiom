"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Label, Poly, Stage, f, type Pt } from "./geo";

/** Four copies of a right triangle in a square of side a + b, arranged two ways. */
export function Pythagoras() {
  const [a, setA] = useState(3);
  const [b, setB] = useState(4);
  const [mode, setMode] = useState<"one" | "two">("one");
  const n = a + b;
  const c2 = a * a + b * b;
  // Arrangement one: triangles in the corners, leaving a tilted square of side c.
  const one: Pt[][] = [
    [{ x: 0, y: 0 }, { x: a, y: 0 }, { x: 0, y: b }],
    [{ x: a, y: 0 }, { x: n, y: 0 }, { x: n, y: a }],
    [{ x: n, y: a }, { x: n, y: n }, { x: b, y: n }],
    [{ x: b, y: n }, { x: 0, y: n }, { x: 0, y: b }],
  ];
  const inner: Pt[] = [{ x: a, y: 0 }, { x: n, y: a }, { x: b, y: n }, { x: 0, y: b }];
  // Arrangement two: the triangles pair into two a-by-b rectangles, leaving squares a² and b².
  const two: Pt[][] = [
    [{ x: 0, y: 0 }, { x: b, y: 0 }, { x: b, y: a }],
    [{ x: 0, y: 0 }, { x: 0, y: a }, { x: b, y: a }],
    [{ x: b, y: a }, { x: n, y: a }, { x: n, y: n }],
    [{ x: b, y: a }, { x: b, y: n }, { x: n, y: n }],
  ];
  const sqA: Pt[] = [{ x: b, y: 0 }, { x: n, y: 0 }, { x: n, y: a }, { x: b, y: a }];
  const sqB: Pt[] = [{ x: 0, y: a }, { x: b, y: a }, { x: b, y: n }, { x: 0, y: n }];
  const tris = mode === "one" ? one : two;
  return (
    <Viz>
      <Controls>
        <Choice
          label="Arrangement"
          value={mode}
          onChange={setMode}
          options={[
            { value: "one", label: "Corners" },
            { value: "two", label: "Two rectangles" },
          ]}
        />
      </Controls>
      <Controls>
        <Stepper label="a" value={a} min={1} max={6} step={0.5} onChange={setA} format={(v) => f(v)} />
        <Stepper label="b" value={b} min={1} max={6} step={0.5} onChange={setB} format={(v) => f(v)} />
      </Controls>
      <Stage xmin={-0.4} xmax={n + 0.4} ymin={-0.4} ymax={n + 0.4} width={360} label={mode === "one" ? `A square of side a plus b with four right triangles in its corners, leaving a tilted square of area ${f(c2)}.` : `The same square with the four triangles paired into two rectangles, leaving squares of area ${f(a * a)} and ${f(b * b)}.`}>
        {(s) => (
          <>
            <Poly pts={[{ x: 0, y: 0 }, { x: n, y: 0 }, { x: n, y: n }, { x: 0, y: n }]} s={s} width={2} />
            {mode === "one" ? (
              <>
                <Poly pts={inner} s={s} cls="tone-a" fill="currentColor" opacity={0.2} />
                <Label p={{ x: n / 2, y: n / 2 }} s={s} cls="tone-a" dy={4}>
                  c² = {f(c2)}
                </Label>
              </>
            ) : (
              <>
                <Poly pts={sqA} s={s} cls="tone-a" fill="currentColor" opacity={0.2} />
                <Poly pts={sqB} s={s} cls="tone-c" fill="currentColor" opacity={0.2} />
                <Label p={{ x: b + a / 2, y: a / 2 }} s={s} cls="tone-a" dy={4}>
                  a²
                </Label>
                <Label p={{ x: b / 2, y: a + b / 2 }} s={s} cls="tone-c" dy={4}>
                  b²
                </Label>
              </>
            )}
            {tris.map((t, i) => (
              <Poly key={i} pts={t} s={s} cls="tone-b" fill="currentColor" opacity={0.12} width={1.5} />
            ))}
          </>
        )}
      </Stage>
      <p className="mono-line">
        (a + b)² − 4 × ½ab = {f(n * n)} − {f(2 * a * b)} = <span className="hot">{f(c2)}</span>
      </p>
      <Readout>
        {mode === "one"
          ? `Outside the four triangles is one square, of side c: area ${f(c2)}.`
          : `Outside the same four triangles are two squares, of areas ${f(a * a)} and ${f(b * b)}, which add to ${f(c2)}.`}{" "}
        The leftover area is the same both ways, so c² = a² + b².
      </Readout>
    </Viz>
  );
}
