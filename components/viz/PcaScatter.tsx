"use client";

import { useMemo, useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";
import { sym2 } from "./conic";

/** A fixed cloud of 40 points with a clear main direction, from a small deterministic generator. */
function cloud(): [number, number][] {
  let seed = 12345;
  const rand = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  const normal = () => rand() + rand() + rand() + rand() - 2;
  const pts: [number, number][] = [];
  const c = Math.cos(Math.PI / 6);
  const s = Math.sin(Math.PI / 6);
  for (let i = 0; i < 40; i++) {
    const t = 3.6 * normal();
    const r = 1 * normal();
    pts.push([4 + t * c - r * s, 3 + t * s + r * c]);
  }
  return pts;
}

/** Lay 7.5 (principal component analysis: mean-deviation form, covariance matrix, principal components, total variance): the variance of the data along a direction is uᵀSu, largest along the top eigenvector of S. */
export function PcaScatter() {
  const [deg, setDeg] = useState(90);
  const { pts, mean, S } = useMemo(() => {
    const pts = cloud();
    const n = pts.length;
    const mean: [number, number] = [
      pts.reduce((a, p) => a + p[0], 0) / n,
      pts.reduce((a, p) => a + p[1], 0) / n,
    ];
    let sxx = 0;
    let sxy = 0;
    let syy = 0;
    for (const [x, y] of pts) {
      sxx += (x - mean[0]) ** 2;
      sxy += (x - mean[0]) * (y - mean[1]);
      syy += (y - mean[1]) ** 2;
    }
    return {
      pts,
      mean,
      S: [sxx / (n - 1), sxy / (n - 1), syy / (n - 1)] as [
        number,
        number,
        number,
      ],
    };
  }, []);
  const { l1, l2, q } = sym2(S[0], S[1], S[2]);
  const th = (deg * Math.PI) / 180;
  const d: [number, number] = [Math.cos(th), Math.sin(th)];
  const varAt = (t: number) => {
    const c = Math.cos(t);
    const s = Math.sin(t);
    return S[0] * c * c + 2 * S[1] * c * s + S[2] * s * s;
  };
  const v = varAt(th);
  let pc = (Math.atan2(q[1], q[0]) * 180) / Math.PI;
  pc = ((pc % 180) + 180) % 180;

  return (
    <Viz label="The direction of greatest variance">
      <Controls>
        <Stepper
          label="direction"
          value={deg}
          min={0}
          max={175}
          step={5}
          onChange={setDeg}
          format={(x) => `${x}°`}
        />
      </Controls>
      <p className="mono-line">
        S = [{fmt(S[0], 2)}, {fmt(S[1], 2)}; {fmt(S[1], 2)}, {fmt(S[2], 2)}],
        eigenvalues {fmt(l1, 2)} and {fmt(l2, 2)}
      </p>
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <Plot
          xmin={-2}
          xmax={10}
          ymin={-3}
          ymax={9}
          width={300}
          height={300}
          label="the data, the mean, a line in the chosen direction and the projections onto it"
        >
          {(s) => (
            <>
              <line
                x1={s.x(mean[0] - 12 * q[0])}
                y1={s.y(mean[1] - 12 * q[1])}
                x2={s.x(mean[0] + 12 * q[0])}
                y2={s.y(mean[1] + 12 * q[1])}
                stroke="var(--success)"
                strokeDasharray="5 3"
              />
              <line
                x1={s.x(mean[0] - 12 * d[0])}
                y1={s.y(mean[1] - 12 * d[1])}
                x2={s.x(mean[0] + 12 * d[0])}
                y2={s.y(mean[1] + 12 * d[1])}
                stroke="var(--link)"
                strokeWidth={2}
              />
              {pts.map(([x, y], i) => {
                const t = (x - mean[0]) * d[0] + (y - mean[1]) * d[1];
                const px = mean[0] + t * d[0];
                const py = mean[1] + t * d[1];
                return (
                  <g key={i}>
                    <line
                      x1={s.x(x)}
                      y1={s.y(y)}
                      x2={s.x(px)}
                      y2={s.y(py)}
                      stroke="currentColor"
                      opacity={0.25}
                    />
                    <circle cx={s.x(x)} cy={s.y(y)} r={3} fill="currentColor" />
                  </g>
                );
              })}
              <circle
                cx={s.x(mean[0])}
                cy={s.y(mean[1])}
                r={5}
                fill="var(--error)"
              />
            </>
          )}
        </Plot>
        <Plot
          xmin={0}
          xmax={Math.PI}
          ymin={0}
          ymax={Math.ceil(l1) + 1}
          width={260}
          height={300}
          label="variance along the direction, against the angle from 0 to π"
        >
          {(s) => (
            <>
              <path
                d={curve(varAt, 0, Math.PI, s)}
                fill="none"
                stroke="var(--link)"
                strokeWidth={2.5}
              />
              <circle cx={s.x(th)} cy={s.y(v)} r={5} fill="var(--error)" />
            </>
          )}
        </Plot>
      </div>
      <Readout>
        Variance of the projections onto the blue line: uᵀSu = {fmt(v, 2)}. The
        total variance, trace S = {fmt(S[0] + S[2], 2)}, is the same in every
        pair of perpendicular directions. The largest variance, {fmt(l1, 2)}, is
        along the first principal component at about {fmt(pc, 1)}° (dashed
        green), and it explains {fmt((100 * l1) / (l1 + l2), 1)}% of the total.
        The right plot shows uᵀSu as the direction turns from 0 to π.
      </Readout>
    </Viz>
  );
}
