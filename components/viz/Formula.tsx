"use client";

import { useState } from "react";
import { type Formula as F, parse, show } from "./logic";
import { Readout, Viz } from "./parts";

const CONNECTIVES = ["¬", "∧", "∨"];
const MORE = ["→", "↔"];

const NAMES: Record<string, string> = { "∧": "conjunction (and)", "∨": "disjunction (or)", "→": "conditional (if, then)", "↔": "biconditional (if and only if)" };

function Tree({ f }: { f: F }) {
  if (f.k === "var" || f.k === "const") return <li>{show(f)}: a single statement</li>;
  if (f.k === "not")
    return (
      <li>
        {show(f)}: the negation of
        <ul>
          <Tree f={f.a} />
        </ul>
      </li>
    );
  return (
    <li>
      {show(f)}: the {NAMES[f.op]} of
      <ul>
        <Tree f={f.a} />
        <Tree f={f.b} />
      </ul>
    </li>
  );
}

/** Type or tap a formula: is it well formed, and how is it built? */
export function Formula({ start = "¬(P ∧ Q) ∨ R", full }: { start?: string; full?: string }) {
  const [src, setSrc] = useState(start);
  const p = parse(src);
  const own = [...new Set(start.match(/[A-Z]/g) ?? [])].sort();
  const letters = own.length ? own : ["P", "Q", "R"];
  const keys = [...letters, ...CONNECTIVES, ...(full ? MORE : []), "(", ")"];
  return (
    <Viz>
      <label className="formula-label">
        <span className="stepper-label">Formula</span>
        <input
          className="formula-field"
          value={src}
          spellCheck={false}
          autoCapitalize="characters"
          onChange={(e) => setSrc(e.target.value)}
          aria-describedby="formula-verdict"
        />
      </label>
      <div className="formula-keys" role="group" aria-label="Symbols">
        {keys.map((k) => (
          <button key={k} type="button" className="viz-button formula-key" aria-label={`Add ${k}`} onClick={() => setSrc(src + (/[∧∨→↔]/.test(k) ? ` ${k} ` : k))}>
            {k}
          </button>
        ))}
        <button type="button" className="viz-button formula-key" aria-label="Delete the last symbol" onClick={() => setSrc(src.trimEnd().slice(0, -1).trimEnd())}>
          ⌫
        </button>
        <button type="button" className="viz-button" onClick={() => setSrc("")}>
          Clear
        </button>
      </div>
      {p.ok ? (
        <ul className="formula-tree" aria-label="How the formula is built">
          <Tree f={p.f} />
        </ul>
      ) : null}
      <Readout>
        <span id="formula-verdict">
          {p.ok ? `Well formed. Its main connective is ${p.f.k === "var" ? "none: it is a single letter" : p.f.k === "not" ? "¬, so it is a negation" : p.f.k === "const" ? "none: it is a constant" : `${p.f.op}, so it is a ${NAMES[p.f.op]}`}.` : `Not well formed: ${p.error}.`}
        </span>
      </Readout>
    </Viz>
  );
}
