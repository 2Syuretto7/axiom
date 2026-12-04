/**
 * Which network a request comes from, for throttling, as Bedrock's.
 *
 * IPv4 addresses count individually. IPv6 addresses count by their /64
 * prefix, because one home or phone network hands out a whole /64.
 */

type HeaderSource = { get(name: string): string | null };

/** The client address Vercel reports, or null when there is none. */
export function clientAddress(headers: HeaderSource): string | null {
  const real = headers.get("x-real-ip")?.trim();
  if (real) return real;
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || null;
}

function expandIPv6(address: string): string[] | null {
  const [head, tail, ...extra] = address.split("::");
  if (extra.length > 0) return null;
  const left = head ? head.split(":") : [];
  const right = tail !== undefined && tail !== "" ? tail.split(":") : [];
  const missing = 8 - left.length - right.length;
  if (tail === undefined ? missing !== 0 : missing < 1) return null;
  const groups = [...left, ...Array<string>(tail === undefined ? 0 : missing).fill("0"), ...right];
  if (groups.length !== 8 || !groups.every((group) => /^[0-9a-f]{1,4}$/u.test(group))) {
    return null;
  }
  return groups.map((group) => group.replace(/^0+(?=.)/u, ""));
}

/**
 * The network an address belongs to, as a stable string: the address for
 * IPv4, the /64 prefix for IPv6, or "unknown".
 */
export function networkOf(address: string | null): string {
  if (!address) return "unknown";
  let value = address.trim().toLowerCase();
  // Strip a zone index and brackets.
  value = value.replace(/^\[|\]$/gu, "").replace(/%.*$/u, "");

  const mapped = value.match(/^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/u);
  if (mapped) value = mapped[1];

  if (/^\d{1,3}(\.\d{1,3}){3}$/u.test(value)) {
    const parts = value.split(".").map(Number);
    if (parts.every((part) => part >= 0 && part <= 255)) return `v4:${parts.join(".")}`;
    return "unknown";
  }

  const groups = expandIPv6(value);
  if (groups) return `v6:${groups.slice(0, 4).join(":")}::/64`;
  return "unknown";
}
