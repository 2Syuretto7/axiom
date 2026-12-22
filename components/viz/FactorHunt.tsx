"use client";

import { useState } from "react";
import { type Z2, factorisations, norm, ofNorm, over, show } from "./quadratic";
import { tint } from "./gparts";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

const R: Record<string, { D: number; root: string }> = { "ℤ[√−5]": { D: -5, root: "√−5" }, "ℤ[i]": { D: -1, root: "i" }, "ℤ[√−2]": { D: -2, root: "√−2" }, "ℤ[√−3]": { D: -3, root: "√−3" }, "ℤ[√−6]": { D: -6, root: "√−6" } };

/** Dummit and Foote 8.3: all factorisations of an integer into irreducibles, up to order and units. */
export function FactorHunt() {
  const [name, setName] = useState("ℤ[√−5]");
  const [n, setN] = useState(6);
  const { D, root } = R[name];
  const fs = factorisations([n, 0], D);
  const tone: Z2[] = [];
  const id = (z: Z2) => {
    const i = tone.findIndex((t) => norm(t, D) === norm(z, D) && over(t, z, D));
    return i < 0 ? tone.push(z) - 1 : i;
  };
  const rows = fs.map((f) => f.map((z) => ({ z, c: id(z) })));
  const lengths = [...new Set(fs.map((f) => f.length))];
  // An irreducible that divides n without appearing in another factorisation is not prime.
  const odd = fs.length > 1 ? fs[0].find((z) => !fs[1].some((y) => over(y, z, D))) : undefined;
  const divisors = Array.from({ length: n * n }, (_, i) => i + 1).filter((m) => m > 1 && m < n * n && (n * n) % m === 0);
  const absent = divisors.filter((m) => !ofNorm(m, D).length);
  return (
    <Viz label="how many ways to factor?">
      <Controls>
        <Choice label="Ring" value={name} onChange={setName} options={Object.keys(R).map((value) => ({ value, label: value }))} />
        <Stepper label="factor the integer" value={n} min={2} max={30} onChange={setN} />
      </Controls>
      <div role="list">
        {rows.map((f, i) => (
          <div key={i} role="listitem" className="gp-chips" style={{ alignItems: "center", margin: "8px 0" }}>
            <span className="gp-label" style={{ margin: 0 }}>
              {n} =
            </span>
            {f.map(({ z, c }, j) => (
              <span key={j} className="gp-chip" style={{ background: tint(c, Math.max(tone.length, 3), 0.4), padding: "6px 12px" }}>
                {show(z, root)}
                <small style={{ opacity: 0.7, marginLeft: 6 }}>N = {norm(z, D)}</small>
              </span>
            ))}
          </div>
        ))}
      </div>
      <Readout>
        In {name}, {n} is {fs.length === 1 ? (fs[0].length === 1 ? "irreducible" : "a product of irreducibles in one way") : `a product of irreducibles in ${fs.length} ways`}, up to order and units. {fs.length > 1 ? `So ${name} is not a unique factorisation domain. ${odd ? `${show(odd, root)} divides the product in the second line but no single factor of it, so it is irreducible and not prime.` : ""}` : D === -1 || D === -2 ? `That is always so: ${name} is Euclidean.` : "One integer with one factorisation proves nothing; try others."} {lengths.length > 1 ? "Even the number of factors differs. " : ""}The norms of the factors multiply to {n}² = {n * n}{absent.length ? `, and no element has norm ${absent.slice(0, 4).join(", ")}` : ""}.
      </Readout>
    </Viz>
  );
}
