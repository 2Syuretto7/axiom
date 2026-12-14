"use client";

import { useState } from "react";
import { Readout, Viz } from "./parts";
import { AngleMark, Circ, Handle, Label, Poly, Stage, angleAt, circumcentre, dist, f, mid, orient, type Pt } from "./geo";

/** The sine rule and the cosine rule, live on a triangle the reader drags. */
export function TriangleSolver() {
  const [A, setA] = useState<Pt>({ x: -1, y: 3 });
  const [B, setB] = useState<Pt>({ x: -3, y: -2 });
  const [C, setC] = useState<Pt>({ x: 3, y: -2 });
  const degenerate = Math.abs(orient(A, B, C)) < 0.05;
  const a = dist(B, C);
  const b = dist(C, A);
  const c = dist(A, B);
  const angA = angleAt(A, B, C);
  const angB = angleAt(B, C, A);
  const angC = angleAt(C, A, B);
  const rad = (d: number) => (d * Math.PI) / 180;
  const O = degenerate ? null : circumcentre(A, B, C);
  const R = O ? dist(O, A) : 0;
  const n = (v: number, p = 3) => f(v, p);
  const term = 2 * a * b * Math.cos(rad(angC));
  const sign = Math.abs(angC - 90) < 0.05 ? "zero" : angC < 90 ? "positive" : "negative";
  return (
    <Viz>
      <Stage
        xmin={-6}
        xmax={6}
        ymin={-4.5}
        ymax={5.5}
        width={440}
        label={
          degenerate
            ? "The three corners are in a line, so there is no triangle."
            : `Triangle with a = ${n(a, 2)}, b = ${n(b, 2)}, c = ${n(c, 2)} and angles A = ${n(angA, 1)}°, B = ${n(angB, 1)}°, C = ${n(angC, 1)}°. Circumscribed circle of radius ${n(R, 2)}.`
        }
      >
        {(s) => (
          <>
            {O ? <Circ c={O} r={R} s={s} cls="tone-e" width={1.2} dash="5 4" /> : null}
            {O ? <circle cx={s.x(O.x)} cy={s.y(O.y)} r={3} fill="currentColor" opacity={0.5} /> : null}
            <Poly pts={[A, B, C]} s={s} cls="tone-a" fill="var(--link)" opacity={0.08} />
            {!degenerate ? (
              <>
                <AngleMark v={A} a={B} b={C} s={s} r={22} cls="tone-d" />
                <AngleMark v={B} a={C} b={A} s={s} r={22} cls="tone-d" />
                <AngleMark v={C} a={A} b={B} s={s} r={22} cls={angC > 90.05 ? "tone-c" : "tone-b"} />
              </>
            ) : null}
            <Label p={mid(B, C)} s={s} dy={16}>
              a
            </Label>
            <Label p={mid(C, A)} s={s} dx={12}>
              b
            </Label>
            <Label p={mid(A, B)} s={s} dx={-12}>
              c
            </Label>
            <Handle p={A} s={s} name="A" onMove={setA} step={0.5} snap={0.25} />
            <Handle p={B} s={s} name="B" onMove={setB} step={0.5} snap={0.25} labelOffset={{ x: -18, y: 16 }} />
            <Handle p={C} s={s} name="C" onMove={setC} step={0.5} snap={0.25} labelOffset={{ x: 10, y: 16 }} />
          </>
        )}
      </Stage>
      {degenerate ? null : (
        <>
          <p className="mono-line">
            a = {n(a)}, b = {n(b)}, c = {n(c)} · A = {n(angA, 1)}°, B = {n(angB, 1)}°, C = {n(angC, 1)}°
          </p>
          <p className="mono-line">
            a/sin A = {n(a / Math.sin(rad(angA)))} · b/sin B = {n(b / Math.sin(rad(angB)))} · c/sin C = {n(c / Math.sin(rad(angC)))} · 2R ={" "}
            <span className="hot">{n(2 * R)}</span>
          </p>
          <p className="mono-line">
            c² = {n(c * c)} · a² + b² = {n(a * a + b * b)} · 2ab cos C = <span className="hot">{n(term)}</span>
          </p>
        </>
      )}
      <Readout>
        {degenerate
          ? "The corners are in a line: there is no triangle, and no circle passes through three points of a line."
          : sign === "zero"
            ? "C is a right angle: the correction term 2ab cos C is zero, and the cosine rule is Pythagoras."
            : sign === "positive"
              ? `C is acute (${n(angC, 1)}°): the correction term is positive, so c² is less than a² + b² by ${n(term)}.`
              : `C is obtuse (${n(angC, 1)}°): the correction term is negative, so c² is more than a² + b² by ${n(-term)}.`}
      </Readout>
    </Viz>
  );
}
