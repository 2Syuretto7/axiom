/**
 * A timed question's time in words. A choice allows 15 to 45 seconds and a
 * short typed answer up to three and a half minutes, so past a minute the
 * time is said in minutes and seconds.
 */

const split = (seconds: number) => {
  const s = Math.max(0, Math.round(seconds));
  return { m: Math.floor(s / 60), r: s % 60, s };
};

/** "45 s", "1 min 30 s" or "3 min": for a label or a countdown. */
export function clockShort(seconds: number): string {
  const { m, r, s } = split(seconds);
  if (m === 0) return `${s} s`;
  return r === 0 ? `${m} min` : `${m} min ${r} s`;
}

/** "45 seconds", "1 minute 30 seconds" or "3 minutes": in a sentence. */
export function clockWords(seconds: number): string {
  const { m, r, s } = split(seconds);
  if (m === 0) return `${s} seconds`;
  const minutes = `${m} ${m === 1 ? "minute" : "minutes"}`;
  return r === 0 ? minutes : `${minutes} ${r} seconds`;
}
