"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";
import { Arrow3, SpaceView, type P3 } from "./space";

type Mode = "distance" | "line";

const dot = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const lin = (p: P3, t: number, v: P3): P3 => [p[0] + t * v[0], p[1] + t * v[1], p[2] + t * v[2]];
const unit = (a: P3): P3 => { const l = Math.sqrt(dot(a, a)); return [a[0] / l, a[1] / l, a[2] / l]; };

/** A plane ax + by + cz = d with its normal; the distance from a point to it, or where a line meets it. */
export function LinePlane() {
  const [n, setN] = useState<P3>([1, 1, 2]);
  const [d, setD] = useState(2);
  const [P, setP] = useState<P3>([2, -1, 3]);
  const [v, setV] = useState<P3>([1, 0, -1]);
  const [mode, setMode] = useState<Mode>("distance");
  const set = (f: typeof setN, i: number) => (x: number) => f((old) => { const m = [...old] as P3; m[i] = x; return m; });
  const sub = ["₁", "₂", "₃"];
  const nn = dot(n, n);
  const ok = nn > 0;
  const R = 4;
  // Plane patch around the point of the plane nearest the origin.
  const C0: P3 = ok ? lin([0, 0, 0], d / nn, n) : [0, 0, 0];
  const helper: P3 = Math.abs(n[0]) < 0.9 * Math.sqrt(nn) ? [1, 0, 0] : [0, 1, 0];
  const e1 = ok ? unit(cross(n, helper)) : ([1, 0, 0] as P3);
  const e2 = ok ? unit(cross(n, e1)) : ([0, 1, 0] as P3);
  const h = 3.2;
  const corner = (s: number, t: number): P3 => [C0[0] + s * e1[0] + t * e2[0], C0[1] + s * e1[1] + t * e2[1], C0[2] + s * e1[2] + t * e2[2]];
  const grid: [P3, P3][] = [];
  for (let k = -4; k <= 4; k++) {
    grid.push([corner(-h, (k * h) / 4), corner(h, (k * h) / 4)]);
    grid.push([corner((k * h) / 4, -h), corner((k * h) / 4, h)]);
  }
  const value = dot(n, P) - d;
  const dist = ok ? Math.abs(value) / Math.sqrt(nn) : NaN;
  const foot: P3 = ok ? lin(P, -value / nn, n) : P;
  const nv = dot(n, v);
  const vZero = dot(v, v) === 0;
  const tHit = nv !== 0 ? -value / nv : NaN;
  const hit: P3 | null = Number.isFinite(tHit) ? lin(P, tHit, v) : null;
  const nHat = ok ? unit(n) : ([0, 0, 1] as P3);
  let status = "";
  if (!ok) status = "n = 0 does not define a plane.";
  else if (mode === "distance") status = `n · P − d = ${value} · distance = |${value}| / √${nn} = ${fmt(dist, 4)} · nearest point (${foot.map((x) => fmt(x, 3)).join(", ")})`;
  else if (vZero) status = "v = 0 gives no line.";
  else if (nv !== 0) status = `n · v = ${nv} ≠ 0, so the line meets the plane once: t = −(n · P − d)/(n · v) = ${fmt(tHit, 4)}, at (${hit!.map((x) => fmt(x, 3)).join(", ")}) · angle with the plane ${fmt((Math.asin(Math.abs(nv) / Math.sqrt(nn * dot(v, v))) * 180) / Math.PI, 2)}°`;
  else if (value === 0) status = "n · v = 0 and P is on the plane: the whole line lies in the plane.";
  else status = `n · v = 0, so the line is parallel to the plane, at distance ${fmt(dist, 4)}: no intersection.`;
  return (
    <Viz label="Lines and planes">
      <Controls>
        <Choice label="show" value={mode} onChange={(x) => setMode(x as Mode)} options={[{ value: "distance", label: "distance to a point" }, { value: "line", label: "a line meeting the plane" }]} />
        {[0, 1, 2].map((i) => <Stepper key={`n${i}`} label={`n${sub[i]}`} value={n[i]} min={-3} max={3} onChange={set(setN, i)} />)}
        <Stepper label="d" value={d} min={-6} max={6} onChange={setD} />
        {[0, 1, 2].map((i) => <Stepper key={`p${i}`} label={`P ${"xyz"[i]}`} value={P[i]} min={-3} max={3} onChange={set(setP, i)} />)}
        {mode === "line" ? [0, 1, 2].map((i) => <Stepper key={`v${i}`} label={`v${sub[i]}`} value={v[i]} min={-3} max={3} onChange={set(setV, i)} />) : null}
      </Controls>
      <p className="mono-line">
        plane: <span className="hot">{n[0]}x + {n[1]}y + {n[2]}z = {d}</span>, normal n = ⟨{n.join(", ")}⟩{mode === "line" ? ` · line: r = ⟨${P.join(", ")}⟩ + t⟨${v.join(", ")}⟩` : ""}
      </p>
      <p className="mono-line">{status}</p>
      <SpaceView R={R} label={`The plane ${n[0]}x + ${n[1]}y + ${n[2]}z = ${d} and the point P(${P.join(", ")}).`}>
        {(p) => {
          const a = p.at(P);
          return (
            <>
              {ok ? <path d={p.path([corner(-h, -h), corner(h, -h), corner(h, h), corner(-h, h)], true)} fill="var(--link)" fillOpacity={0.12} stroke="var(--link)" strokeOpacity={0.5} /> : null}
              {ok ? grid.map(([u, w], i) => <path key={`g${i}`} d={p.path([u, w])} stroke="var(--link)" opacity={0.18} />) : null}
              {ok ? <Arrow3 p={p} a={C0} b={lin(C0, 1.6, nHat)} color="var(--link)" /> : null}
              {ok && mode === "distance" ? (
                <>
                  <path d={p.path([P, foot])} stroke="var(--error)" strokeWidth={2.6} />
                  <circle cx={p.at(foot).x} cy={p.at(foot).y} r={4} fill="var(--error)" />
                </>
              ) : null}
              {ok && mode === "line" && !vZero ? (
                <>
                  <path d={p.path([lin(P, -6, v), lin(P, 6, v)])} stroke="var(--success)" strokeWidth={2.2} />
                  <Arrow3 p={p} a={P} b={lin(P, 1, v)} color="var(--success)" width={3} />
                  {hit ? <circle cx={p.at(hit).x} cy={p.at(hit).y} r={5} fill="var(--error)" /> : null}
                </>
              ) : null}
              <circle cx={a.x} cy={a.y} r={4.5} fill="currentColor" />
              <text x={a.x + 8} y={a.y - 8} fontSize={13} fill="currentColor">P</text>
            </>
          );
        }}
      </SpaceView>
      <Readout>
        {mode === "distance"
          ? "The shaded square is part of the plane; the blue arrow is the unit normal. The red segment drops from P perpendicular to the plane, so it runs along n, and its length is the component of (P − any point of the plane) along n. Change d alone and the plane slides along n without turning: every plane with the same normal is parallel to this one."
          : "The green line passes through P with direction v (the arrow). The red dot is where it meets the plane. Make v perpendicular to n (n · v = 0) and the line runs parallel to the plane: it either misses it entirely or lies inside it."}
      </Readout>
    </Viz>
  );
}
