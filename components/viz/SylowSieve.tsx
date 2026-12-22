"use client";

import { useState } from "react";
import { Controls, NumberField, Readout, Viz } from "./parts";
import { sylowData, verdict } from "./sylow";
import { Act } from "./gparts";

const TRY = [30, 56, 105, 132, 36, 60, 168];

/** Dummit and Foote 4.5: what Sylow's theorem alone says about a simple group of order n. */
export function SylowSieve({ start = "30" }: Record<string, string>) {
  const [n, setN] = useState(Number(start) || 30);
  const data = sylowData(n);
  const v = verdict(n);
  return (
    <Viz label="could a group of this order be simple?">
      <Controls>
        <NumberField label="order n" value={n} min={2} max={2000} onChange={setN} />
        <div className="gp-chips">
          {TRY.map((x) => (
            <Act key={x} onClick={() => setN(x)} pressed={x === n}>
              {x}
            </Act>
          ))}
        </div>
      </Controls>
      <div className="gp-scroll">
        <table className="gp-table">
          <thead>
            <tr>
              <th>p</th>
              <th>order of P</th>
              <th>m</th>
              <th>nₚ divides m and is 1 mod p</th>
            </tr>
          </thead>
          <tbody>
            {data.map((d) => (
              <tr key={d.p}>
                <td>{d.p}</td>
                <td>{d.p ** d.a}</td>
                <td>{d.m}</td>
                <td className={d.options.length === 1 ? "gp-hit gp-wide" : "gp-wide"}>
                  {d.options.map((k) => {
                    const dead = k > 1 && data.length > 1 && !v.left.find((x) => x.p === d.p)!.options.includes(k);
                    return (
                      <span key={k} style={{ textDecoration: dead ? "line-through" : undefined, opacity: dead ? 0.5 : 1, marginRight: 8 }}>
                        {k}
                      </span>
                    );
                  })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout>
        n = {data.map((d) => (d.a > 1 ? `${d.p}${"⁰¹²³⁴⁵⁶⁷⁸⁹"[d.a] ?? "¹⁰"}` : d.p)).join(" · ")}. {v.text}{" "}
        {v.tool === "prime" ? "" : v.tool !== "open" ? `So no group of order ${n} is simple.` : n === 60 ? "It cannot: A₅ is simple of order 60." : n === 168 ? "It cannot: there is a simple group of order 168, GL₃(𝔽₂)." : `Order ${n} needs a cleverer argument, or there may be a simple group.`}
        {v.tool === "index" || v.tool === "count" || v.tool === "open" ? " Crossed-out values fail because a simple group with k > 1 Sylow subgroups embeds in Aₖ." : ""}
      </Readout>
    </Viz>
  );
}
