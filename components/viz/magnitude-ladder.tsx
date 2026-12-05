"use client";

import { useState } from "react";
import { front, ordinary, over, type Sci } from "@/lib/viz/order";
import { Choice, ControlRow, VizStatus } from "./controls";
import { Figure } from "./figure";

/** A length in metres: the digits in front as written, and the power of ten. */
type Thing = { label: string; name: string; about: boolean; written: string; n: number };

const THINGS: Record<string, Thing> = {
  atom: { label: "Atom", name: "A hydrogen atom, across", about: true, written: "1", n: -10 },
  cell: { label: "Blood cell", name: "A red blood cell, across", about: true, written: "8", n: -6 },
  person: { label: "Person", name: "A tall person", about: true, written: "1.7", n: 0 },
  everest: { label: "Everest", name: "Mount Everest, high", about: false, written: "8.849", n: 3 },
  earth: { label: "Earth", name: "The Earth, across", about: false, written: "1.2742", n: 7 },
  moon: { label: "Moon", name: "The Moon, away", about: true, written: "3.844", n: 8 },
  sun: { label: "Sun", name: "The Sun, away", about: true, written: "1.496", n: 11 },
};

const LOW = -11;
const HIGH = 12;
const sci = (t: Thing): Sci => ({ a: Number(t.written), n: t.n });
const size = (t: Thing) => t.n + Math.log10(Number(t.written));
const along = (x: number) => ((x - LOW) / (HIGH - LOW)) * 100;
const minus = (n: number) => (n < 0 ? `−${-n}` : String(n));

/** a × 10^n, with the exponent raised. */
function Power({ a, n }: { a: string; n: number }) {
  return (
    <span className="whitespace-nowrap font-mono">
      {a} &times; 10<sup>{minus(n)}</sup>
    </span>
  );
}

/**
 * Sizes from an atom to the distance of the Sun, in scientific notation, on
 * a line where each step is a power of ten. Two of them are compared: their
 * orders of magnitude, and how many times one is the other.
 */
export function MagnitudeLadder() {
  const [first, setFirst] = useState("moon");
  const [second, setSecond] = useState("everest");
  const p = THINGS[first];
  const q = THINGS[second];
  const verdict = first === second ? "same" : size(p) > size(q) ? "larger" : "smaller";
  const ratio = verdict === "smaller" ? over(sci(q), sci(p)) : over(sci(p), sci(q));
  const options = Object.entries(THINGS).map(([key, t]) => ({ value: key, label: t.label }));
  const roughly = Math.round(Number(front(ratio)) * 10 ** ratio.n);

  return (
    <Figure
      kind="magnitude-ladder"
      title="Powers of ten"
      description={
        <>
          Seven lengths in metres, from a hydrogen atom, about 10 to the power minus 10 metres
          across, to the distance of the Sun, about 1.5 times 10 to the power 11 metres. You choose
          two. Each is written out in full and in scientific notation, and marked on a line where
          every step is ten times the one before. The status compares their orders of magnitude and
          says how many times larger one is than the other.
        </>
      }
    >
      <ControlRow>
        <Choice label="Compare" options={options} value={first} onChange={setFirst} />
      </ControlRow>
      <ControlRow>
        <Choice label="With" options={options} value={second} onChange={setSecond} />
      </ControlRow>
      <dl className="mt-5 space-y-3 text-small" data-testid="sizes">
        {[p, q].map((t, i) => (
          <div key={i} className="border-t border-line pt-2" data-order={t.n}>
            <dt className="text-fg-secondary">
              {i + 1}. {t.name}
            </dt>
            <dd className="mt-1 text-fg">
              {t.about ? "About " : ""}
              <span className="font-mono">{ordinary(t.written, t.n)}</span> m, which is{" "}
              <Power a={t.written} n={t.n} /> m: order of magnitude {minus(t.n)}.
            </dd>
          </div>
        ))}
      </dl>
      <div className="mt-8" aria-hidden="true">
        <div className="relative h-10 border-b border-fg-secondary">
          {Array.from({ length: HIGH - LOW + 1 }, (_, i) => LOW + i).map((e) => (
            <span
              key={e}
              className={
                e % 5 === 0
                  ? "absolute bottom-0 h-3 w-px bg-fg-secondary"
                  : "absolute bottom-0 h-1.5 w-px bg-fg-faint"
              }
              style={{ left: `${along(e)}%` }}
            />
          ))}
          {[p, q].map((t, i) => (
            <span
              key={i}
              data-mark={i + 1}
              className="absolute bottom-0 flex -translate-x-1/2 flex-col items-center"
              style={{ left: `${along(size(t))}%` }}
            >
              <span className="font-mono text-small text-fg">{i + 1}</span>
              <span className="h-5 w-0.5 bg-accent-500" />
            </span>
          ))}
        </div>
        <div className="relative mt-1 h-5 font-mono text-small text-fg-secondary">
          {[-10, -5, 0, 5, 10].map((e) => (
            <span key={e} className="absolute -translate-x-1/2" style={{ left: `${along(e)}%` }}>
              10<sup>{minus(e)}</sup>
            </span>
          ))}
        </div>
      </div>
      <VizStatus verdict={verdict}>
        {verdict === "same" ? (
          <>Choose two different lengths to compare.</>
        ) : (
          <>
            Orders of magnitude {minus(p.n)} and {minus(q.n)}, which differ by {Math.abs(p.n - q.n)}
            . Dividing the numbers in front and subtracting the exponents, the{" "}
            {verdict === "larger" ? "first" : "second"} is about{" "}
            <Power a={front(ratio)} n={ratio.n} /> times the{" "}
            {verdict === "larger" ? "second" : "first"}
            {ratio.n <= 6 ? <>, roughly {roughly.toLocaleString("en-GB")} times</> : null}.
          </>
        )}
      </VizStatus>
    </Figure>
  );
}
