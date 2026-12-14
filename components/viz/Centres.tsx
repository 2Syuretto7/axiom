"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { Circ, Dot, FullLine, Handle, Poly, Seg, Stage, add, apart, circumcentre, dist, f, foot, mid, scale, type Pt } from "./geo";

type Kind = "circum" | "in" | "centroid" | "ortho" | "euler";

/** The four classical centres of a triangle, and the line through three of them. */
export function Centres() {
  const [A, setA] = useState<Pt>({ x: -3, y: -2 });
  const [B, setB] = useState<Pt>({ x: 3.5, y: -2 });
  const [C, setC] = useState<Pt>({ x: -0.5, y: 3 });
  const [kind, setKind] = useState<Kind>("circum");
  const a = dist(B, C);
  const b = dist(C, A);
  const c = dist(A, B);
  const O = circumcentre(A, B, C);
  const G = scale(add(add(A, B), C), 1 / 3);
  const I: Pt = { x: (a * A.x + b * B.x + c * C.x) / (a + b + c), y: (a * A.y + b * B.y + c * C.y) / (a + b + c) };
  const H = O ? add(add(add(A, B), C), scale(O, -2)) : null;
  const s2 = (a + b + c) / 2;
  const area = Math.sqrt(Math.max(0, s2 * (s2 - a) * (s2 - b) * (s2 - c)));
  const rIn = area / s2;
  const keep = (o: Pt[]) => (p: Pt) => apart(p, o, 1);
  const text: Record<Kind, string> = {
    circum: O ? `The three perpendicular bisectors meet at the circumcentre O, ${f(dist(O, A))} from each corner: the centre of the circle through A, B and C.` : "",
    in: `The three angle bisectors meet at the incentre I, at distance ${f(rIn)} from each side: the centre of the circle touching all three sides.`,
    centroid: "The three medians meet at the centroid G, two thirds of the way along each from its vertex.",
    ortho: H ? "The three altitudes, extended if need be, meet at the orthocentre H." : "",
    euler: "O, G and H always lie on one line, the Euler line, with G between them and HG twice GO.",
  };
  return (
    <Viz>
      <Controls>
        <Choice
          label="Centre"
          value={kind}
          onChange={setKind}
          options={[
            { value: "circum", label: "Circumcentre" },
            { value: "in", label: "Incentre" },
            { value: "centroid", label: "Centroid" },
            { value: "ortho", label: "Orthocentre" },
            { value: "euler", label: "Euler line" },
          ]}
        />
      </Controls>
      <Stage xmin={-6} xmax={6} ymin={-5} ymax={5.5} width={460} label={text[kind]}>
        {(s) => (
          <>
            <Poly pts={[A, B, C]} s={s} fill="currentColor" opacity={0.06} />
            {kind === "circum" && O ? (
              <>
                {[
                  [A, B],
                  [B, C],
                  [C, A],
                ].map(([p, q], i) => (
                  <FullLine key={i} a={mid(p, q)} b={O} s={s} cls="tone-a" width={1} />
                ))}
                <Circ c={O} r={dist(O, A)} s={s} cls="tone-a" dash="4 4" />
                <Dot p={O} s={s} name="O" cls="tone-a" offset={{ x: 12, y: -8 }} />
              </>
            ) : null}
            {kind === "in" ? (
              <>
                {[A, B, C].map((p, i) => (
                  <Seg key={i} a={p} b={I} s={s} cls="tone-b" width={1} />
                ))}
                <Circ c={I} r={rIn} s={s} cls="tone-b" dash="4 4" />
                <Dot p={I} s={s} name="I" cls="tone-b" offset={{ x: 12, y: -8 }} />
              </>
            ) : null}
            {kind === "centroid" ? (
              <>
                <Seg a={A} b={mid(B, C)} s={s} cls="tone-c" width={1} />
                <Seg a={B} b={mid(C, A)} s={s} cls="tone-c" width={1} />
                <Seg a={C} b={mid(A, B)} s={s} cls="tone-c" width={1} />
                <Dot p={G} s={s} name="G" cls="tone-c" offset={{ x: 12, y: -8 }} />
              </>
            ) : null}
            {kind === "ortho" && H ? (
              <>
                {[
                  [A, B, C],
                  [B, C, A],
                  [C, A, B],
                ].map(([p, q, r], i) => (
                  <FullLine key={i} a={p} b={foot(p, q, r)} s={s} cls="tone-e" width={1} />
                ))}
                <Dot p={H} s={s} name="H" cls="tone-e" offset={{ x: 12, y: -8 }} />
              </>
            ) : null}
            {kind === "euler" && O && H ? (
              <>
                <FullLine a={O} b={H} s={s} width={1} dash="5 4" />
                <Dot p={O} s={s} name="O" cls="tone-a" offset={{ x: 12, y: -8 }} />
                <Dot p={G} s={s} name="G" cls="tone-c" offset={{ x: 12, y: -8 }} />
                <Dot p={H} s={s} name="H" cls="tone-e" offset={{ x: 12, y: -8 }} />
              </>
            ) : null}
            <Handle p={A} s={s} name="A" onMove={setA} constrain={keep([B, C])} labelOffset={{ x: -12, y: 4 }} />
            <Handle p={B} s={s} name="B" onMove={setB} constrain={keep([A, C])} labelOffset={{ x: 12, y: 4 }} />
            <Handle p={C} s={s} name="C" onMove={setC} constrain={keep([A, B])} />
          </>
        )}
      </Stage>
      {kind === "euler" && O && H ? (
        <p className="mono-line">
          HG = {f(dist(H, G))} · GO = {f(dist(G, O))} · HG ÷ GO = <span className="hot">{dist(G, O) > 1e-6 ? f(dist(H, G) / dist(G, O)) : "—"}</span>
        </p>
      ) : null}
      <Readout>{text[kind]}</Readout>
    </Viz>
  );
}
