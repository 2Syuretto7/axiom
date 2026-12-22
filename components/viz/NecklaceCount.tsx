"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz, gcd } from "./parts";
import { Pick } from "./gparts";


const INK = ["var(--canvas)", "var(--link)", "var(--error)"];

/** Artin chapter 6, exercise M.7 (Burnside's lemma): count necklaces by averaging fixed colourings. */
export function NecklaceCount() {
  const [n, setN] = useState(4);
  const [kk, setK] = useState<"2" | "3">("2");
  const [flips, setFlips] = useState<"no" | "yes">("no");
  const [g, setG] = useState(2);
  const k = Number(kk);
  const count = n * (flips === "yes" ? 2 : 1);
  // Element j < n turns by j; element n + j sends bead i to j − i.
  const act = (h: number, i: number) => (h < n ? (i + h) % n : (h - n - i + 2 * n) % n);
  const loops = (h: number) => {
    const seen = new Set<number>();
    let c = 0;
    for (let i = 0; i < n; i++)
      if (!seen.has(i)) {
        c++;
        for (let j = i; !seen.has(j); j = act(h, j)) seen.add(j);
      }
    return c;
  };
  const elements = Array.from({ length: count }, (_, h) => h);
  const now = Math.min(g, count - 1);
  const fixed = elements.map((h) => k ** loops(h));
  const total = fixed.reduce((a, b) => a + b, 0);
  const all = k ** n;
  const orbits: { word: number[]; size: number; still: boolean }[] = [];
  const seen = new Set<number>();
  for (let c = 0; c < all; c++) {
    if (seen.has(c)) continue;
    const word = Array.from({ length: n }, (_, i) => Math.floor(c / k ** i) % k);
    const mates = new Set(elements.map((h) => word.reduce((s, x, i) => s + x * k ** act(h, i), 0)));
    mates.forEach((m) => seen.add(m));
    const still = [...mates].some((m) => Array.from({ length: n }, (_, i) => Math.floor(m / k ** i) % k).every((x, i, w) => w[act(now, i)] === x));
    orbits.push({ word, size: mates.size, still });
  }
  const show = orbits.slice(0, 60);
  const name = (h: number) => (h === 0 ? "identity" : h < n ? `turn ${h}` : `flip ${h - n + 1}`);
  return (
    <Viz label="necklaces up to symmetry">
      <Controls>
        <Stepper label="beads" value={n} min={3} max={7} onChange={setN} />
        <Pick label="Colours" value={kk} onChange={setK} options={[{ value: "2", label: "2" }, { value: "3", label: "3" }]} />
        <Pick label="Turning over" value={flips} onChange={setFlips} options={[{ value: "no", label: "not allowed" }, { value: "yes", label: "allowed" }]} />
      </Controls>
      <div className="gp-chips" role="group" aria-label="The symmetries and how many colourings each fixes">
        {elements.map((h) => (
          <button key={h} type="button" className="gp-chip" aria-pressed={h === now} onClick={() => setG(h)}>
            {name(h)}: {k}
            {"⁰¹²³⁴⁵⁶⁷"[loops(h)]} = {fixed[h]}
          </button>
        ))}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 4, maxWidth: 620 }}>
        {show.map(({ word, size, still }, o) => (
          <svg key={o} viewBox="-22 -22 44 50" width={48} height={54} role="img" aria-label={`Necklace ${word.join("")}, ${size} colourings`} opacity={still ? 1 : 0.4}>
            <circle r={14} fill="none" stroke="currentColor" strokeOpacity={0.4} />
            {word.map((c, i) => (
              <circle key={i} cx={Math.round(140 * Math.sin((2 * Math.PI * i) / n)) / 10} cy={Math.round(-140 * Math.cos((2 * Math.PI * i) / n)) / 10} r={4.6} fill={INK[c]} stroke="currentColor" strokeWidth={0.8} />
            ))}
            <text y={27} textAnchor="middle" fontSize={8} fill="currentColor">
              {size}
            </text>
          </svg>
        ))}
      </div>
      <Readout>
        There are {k}
        {"⁰¹²³⁴⁵⁶⁷"[n]} = {all} colourings, in families of different sizes (the number under each necklace), so dividing by {count} fails{all % count ? "" : `: it gives ${all / count}`}. Average the fixed colourings instead: ({flips === "no" ? fixed.join(" + ") : `total ${total}`})/{count} = {total / count} necklaces. The selected {name(now)} {now < n && now > 0 ? `splits the beads into gcd(${now}, ${n}) = ${gcd(now, n)} ${gcd(now, n) === 1 ? "cycle" : "cycles"}, and` : ""} fixes {fixed[now]} colourings; necklaces with such a colouring are drawn brighter.{orbits.length > 60 ? ` The first 60 of ${orbits.length} are shown.` : ""}
      </Readout>
      <p className="viz-hint">When n is prime, check that every family has n members or 1: that is Fermat&apos;s little theorem.</p>
    </Viz>
  );
}
