"use client";

import { useSyncExternalStore } from "react";

const never = () => () => {};
const browserZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
const noZone = () => "";

/** Sends the browser's time zone with the Learn button, so the dates Axiom shows are the learner's own. */
export function TimeZoneField() {
  const tz = useSyncExternalStore(never, browserZone, noZone);
  return <input type="hidden" name="tz" value={tz} />;
}
