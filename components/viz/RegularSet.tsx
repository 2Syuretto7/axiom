"use client";

import { useState } from "react";
import { Controls, Readout, Viz } from "./parts";

const MAX = 6;

type Lang = Set<string>;

const cut = (s: Lang) => new Set([...s].filter((w) => w.length <= MAX));

function concat(a: Lang, b: Lang): Lang {
  const out = new Set<string>();
  for (const x of a) for (const y of b) if (x.length + y.length <= MAX) out.add(x + y);
  return out;
}

function star(a: Lang): Lang {
  let out: Lang = new Set([""]);
  for (;;) {
    const next = new Set([...out, ...concat(out, a)]);
    if (next.size === out.size) return out;
    out = next;
  }
}

/**
 * The strings of length at most 6 in the regular set of a regular expression over {0, 1} (Rosen 13.4).
 * Union is written |, + or ∪; λ (or e) is the empty string and ∅ the empty set. Throws on a syntax error.
 */
export function regularSet(src: string): Lang {
  const s = src.replace(/\s+/g, "").replace(/[+∪U]/g, "|");
  let i = 0;
  const expr = (): Lang => {
    let out = term();
    while (s[i] === "|") {
      i++;
      out = new Set([...out, ...term()]);
    }
    return out;
  };
  const term = (): Lang => {
    let out: Lang = new Set([""]);
    while (i < s.length && s[i] !== "|" && s[i] !== ")") out = concat(out, factor());
    return out;
  };
  const factor = (): Lang => {
    let out = atom();
    while (s[i] === "*") {
      i++;
      out = star(out);
    }
    return out;
  };
  const atom = (): Lang => {
    const c = s[i++];
    if (c === "0" || c === "1") return new Set([c]);
    if (c === "λ" || c === "e") return new Set([""]);
    if (c === "∅") return new Set();
    if (c === "(") {
      const out = expr();
      if (s[i++] !== ")") throw new Error("a bracket is not closed");
      return out;
    }
    throw new Error(c === undefined ? "the expression ends too early" : `unexpected symbol ${c}`);
  };
  const out = expr();
  if (i < s.length) throw new Error(`unexpected symbol ${s[i]}`);
  return cut(out);
}

const PRESETS = ["10*", "(10)*", "0 ∪ 01", "0(0 ∪ 1)*", "(0*1)*", "(0 ∪ 10)*(0 ∪ 10)", "1*(01*01*)*", "(00 ∪ 01 ∪ 10 ∪ 11)*"];

/** Rosen 13.4: type a regular expression and see the strings of its regular set, up to length 6. */
export function RegularSet() {
  const [src, setSrc] = useState("1*(01*01*)*");
  let lang: Lang | null = null;
  let error = "";
  try {
    lang = regularSet(src);
  } catch (e) {
    error = (e as Error).message;
  }
  const rows: string[][] = [];
  if (lang) for (let n = 0; n <= MAX; n++) rows.push([...lang].filter((w) => w.length === n).sort());
  return (
    <Viz label="The regular set of a regular expression">
      <Controls>
        <label className="formula-label">
          <span className="stepper-label">Expression</span>
          <input className="formula-field" value={src} spellCheck={false} onChange={(e) => setSrc(e.target.value)} />
        </label>
      </Controls>
      <Controls>
        {PRESETS.map((p) => (
          <button key={p} type="button" className="viz-button" onClick={() => setSrc(p)}>
            {p}
          </button>
        ))}
      </Controls>
      {lang ? (
        <table className="viz-table viz-table-tight">
          <thead>
            <tr>
              <th>length</th>
              <th>count</th>
              <th>strings</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, n) => (
              <tr key={n}>
                <td>{n}</td>
                <td>
                  {r.length} of {2 ** n}
                </td>
                <td className="mono-line">{r.map((w) => w || "λ").join(" ") || "none"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}
      <Readout>
        {lang
          ? `Write union as ∪, | or +, the empty string as λ or e, and the empty set as ∅. This set has ${lang.size} strings of length at most ${MAX}.`
          : `This is not a regular expression yet: ${error}.`}
      </Readout>
    </Viz>
  );
}
