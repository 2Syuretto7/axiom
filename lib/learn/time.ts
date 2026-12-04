/** Days begin at local midnight, wherever the learner is. */

export const DEFAULT_TIME_ZONE = "UTC";

// Building a formatter is slow, and the ladder reads many days at a time, so each zone's is kept.
const formatters = new Map<string, Intl.DateTimeFormat>();

function formatterFor(timeZone: string): Intl.DateTimeFormat {
  let f = formatters.get(timeZone);
  if (!f) {
    f = new Intl.DateTimeFormat("en-GB", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    formatters.set(timeZone, f);
  }
  return f;
}

export function isTimeZone(tz: unknown): tz is string {
  if (typeof tz !== "string" || tz.length === 0 || tz.length > 64) return false;
  if (formatters.has(tz)) return true;
  try {
    formatterFor(tz);
    return true;
  } catch {
    return false;
  }
}

/** The zone's offset from UTC at an instant, in milliseconds (positive east of Greenwich). */
function offsetAt(at: Date, timeZone: string): number {
  // UTC has no offset, and reading one is the slow part of every day count.
  if (timeZone === "UTC") return 0;
  const parts = formatterFor(timeZone).formatToParts(at);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  const asUtc = Date.UTC(
    get("year"),
    get("month") - 1,
    get("day"),
    get("hour"),
    get("minute"),
    get("second"),
  );
  return asUtc - Math.floor(at.getTime() / 1000) * 1000;
}

/** The instant the learner's current day began. */
export function startOfDay(now: Date, timeZone: string): Date {
  const tz = isTimeZone(timeZone) ? timeZone : DEFAULT_TIME_ZONE;
  const local = new Date(now.getTime() + offsetAt(now, tz));
  const midnightLocal = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate());
  // The offset at midnight can differ from now's on a clock-change day.
  const guess = midnightLocal - offsetAt(now, tz);
  return new Date(midnightLocal - offsetAt(new Date(guess), tz));
}

const DAY = 86_400_000;

/** The learner's calendar day at an instant, as a whole number of days since 1 January 1970. */
export function localDay(at: Date, timeZone: string): number {
  const tz = isTimeZone(timeZone) ? timeZone : DEFAULT_TIME_ZONE;
  return Math.floor((at.getTime() + offsetAt(at, tz)) / DAY);
}

/** The instant a calendar day (as `localDay` numbers them) begins, in the learner's zone. */
export function dayBegins(day: number, timeZone: string): Date {
  const tz = isTimeZone(timeZone) ? timeZone : DEFAULT_TIME_ZONE;
  const midnightLocal = day * DAY;
  // The offset at midnight can differ from the day before's on a clock-change day.
  const guess = midnightLocal - offsetAt(new Date(midnightLocal), tz);
  return new Date(midnightLocal - offsetAt(new Date(guess), tz));
}
