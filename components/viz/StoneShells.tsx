"use client";

import { useMemo, useState } from "react";
import { Circ, Label, type Pt, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

const DISCS = [{ x: -0.8, y: 0.25, r: 1.25 }, { x: 0.75, y: 0.35, r: 1.2 }, { x: 0, y: -0.85, r: 1.05 }];
/** Stone's proof: shrink, take away the earlier sets, expand a little. */
export function StoneShells() {
  const [n, setN] = useState(3);
  const [part, setPart] = useState("T");
  const D = (d: (typeof DISCS)[number], p: Pt) => Math.hypot(p.x - d.x, p.y - d.y);
  const h = 0.05;
  const cells = useMemo(() => {
    const out: { x: number; y: number; t: number }[] = [];
    for (let i = 0; i < 88; i++) for (let j = 0; j < 72; j++) {
      const p = { x: -2.2 + (i + 0.5) * h, y: -2 + (j + 0.5) * h };
      const t = DISCS.findIndex((d) => D(d, p) < d.r);
      if (t >= 0 && D(DISCS[t], p) <= DISCS[t].r - 1 / n) out.push({ ...p, t });
    }
    return out;
  }, [n]);
  const tones = ["tone-a", "tone-c", ""];
  return (
    <Viz label="Stone's refinement">
      <Controls>
        <Stepper label="n" value={n} min={1} max={12} onChange={setN} />
        <Choice label="show" options={[{ value: "T", label: "the pieces T_n" }, { value: "E", label: "the expanded sets E_n" }]} value={part} onChange={setPart} />
      </Controls>
      <Stage xmin={-2.3} xmax={2.3} ymin={-2.1} ymax={1.8} width={520} label="Three discs and their separated pieces">
        {(s) => (
          <>
            {part === "E" && cells.map((c, i) => <circle key={i} className={tones[c.t]} cx={s.x(c.x)} cy={s.y(c.y)} r={(s.k * 1) / (3 * n)} fill="currentColor" fillOpacity={1} opacity={0.35} />)}
            {cells.map((c, i) => <rect key={i} className={tones[c.t]} x={s.x(c.x - h / 2)} y={s.y(c.y + h / 2)} width={h * s.k + 0.4} height={h * s.k + 0.4} fill="currentColor" />)}
            {DISCS.map((d, i) => <Circ key={i} c={d} r={d.r} s={s} cls={tones[i]} dash="5 4" />)}
            {DISCS.map((d, i) => <Label key={i} p={{ x: d.x + (i === 0 ? -1.15 : i === 1 ? 0.95 : 0.75), y: d.y + (i === 2 ? -0.95 : 0.95) }} s={s}>{`U${i + 1}`}</Label>)}
          </>
        )}
      </Stage>
      <Readout>{`${cells.length === 0 ? `For n = ${n} no ball of radius 1/${n} fits into the discs: all pieces are empty.` : `T_${n}(U): points whose ball of radius 1/${n} lies in U and that lie in no earlier disc. Different pieces have a distance of at least 1/${n}${part === "E" ? `, and after expanding by 1/${3 * n} still of at least 1/${3 * n}` : ""}.`} With growing n they fill all three discs.`}</Readout>
    </Viz>
  );
}
