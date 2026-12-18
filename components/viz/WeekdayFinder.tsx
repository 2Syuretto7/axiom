"use client";

import { useState } from "react";
import { Controls, NumberField, Readout, Viz } from "./parts";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** Burton's calendar formula: w ≡ d + [2.6m − 0.2] − 2c + y + [c/4] + [y/4] (mod 7), with March as month 1. */
export function WeekdayFinder() {
  const [d, setD] = useState(14);
  const [month, setMonth] = useState(1);
  const [year, setYear] = useState(2020);
  const daysIn = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const day = Math.min(d, daysIn);
  const m = month >= 3 ? month - 2 : month + 10;
  const Y = month >= 3 ? year : year - 1;
  const c = Math.floor(Y / 100);
  const y = Y % 100;
  const monthTerm = Math.floor((26 * m - 2) / 10);
  const total = day + monthTerm - 2 * c + y + Math.floor(c / 4) + Math.floor(y / 4);
  const w = ((total % 7) + 7) % 7;
  const check = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  return (
    <Viz label="the day of the week">
      <Controls>
        <NumberField label="day" value={d} min={1} max={31} onChange={setD} />
        <NumberField label="month" value={month} min={1} max={12} onChange={setMonth} />
        <NumberField label="year" value={year} min={1601} max={9999} onChange={setYear} />
      </Controls>
      <p className="mono-line">
        {day} {MONTHS[month - 1]} {year} → month m = {m} of the year Y = {Y} = 100·{c} + {y}
      </p>
      <p className="mono-line">
        w ≡ {day} + [2.6·{m} − 0.2] − 2·{c} + {y} + [{c}/4] + [{y}/4]
      </p>
      <p className="mono-line">
        {"  "}= {day} + {monthTerm} − {2 * c} + {y} + {Math.floor(c / 4)} + {Math.floor(y / 4)} = {total} ≡ {w} (mod 7)
      </p>
      <Readout>
        {`${day} ${MONTHS[month - 1]} ${year} was (or will be) a ${DAYS[w]}${d > daysIn ? ` (the day was reduced to ${daysIn}, the last of the month)` : ""}. ${month <= 2 ? `January and February count as months 11 and 12 of the previous year, so that the leap day falls at the very end of the year; that is why Y = ${Y}. ` : ""}${w === check ? "The formula agrees with a direct count of days." : "Warning: this disagrees with a direct count."}`}
      </Readout>
    </Viz>
  );
}
