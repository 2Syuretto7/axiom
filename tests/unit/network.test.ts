/**
 * Which network a request comes from (lib/auth/network.ts), as Bedrock's.
 */
import { describe, expect, it } from "vitest";
import { clientAddress, networkOf } from "@/lib/auth/network";

const headers = (values: Record<string, string>) => new Headers(values);

describe("networkOf", () => {
  it("keeps IPv4 addresses whole", () => {
    expect(networkOf("203.0.113.7")).toBe("v4:203.0.113.7");
    expect(networkOf("203.0.113.8")).not.toBe(networkOf("203.0.113.7"));
  });

  it("groups IPv6 addresses by their /64 network", () => {
    const a = networkOf("2001:db8:abcd:12::1");
    const b = networkOf("2001:0db8:abcd:0012:ffff:1:2:3");
    expect(a).toBe("v6:2001:db8:abcd:12::/64");
    expect(b).toBe(a);
    expect(networkOf("2001:db8:abcd:13::1")).not.toBe(a);
  });

  it("treats an IPv4 address written as IPv6 like the IPv4 address", () => {
    expect(networkOf("::ffff:203.0.113.7")).toBe("v4:203.0.113.7");
  });

  it("strips brackets and zone indexes", () => {
    expect(networkOf("[fe80::1%eth0]")).toBe("v6:fe80:0:0:0::/64");
  });

  it("says unknown for anything else", () => {
    for (const value of [null, "", "not an address", "300.1.1.1", "1::2::3", "12345::"]) {
      expect(networkOf(value)).toBe("unknown");
    }
  });
});

describe("clientAddress", () => {
  it("prefers the address Vercel reports", () => {
    expect(
      clientAddress(headers({ "x-real-ip": "203.0.113.7", "x-forwarded-for": "198.51.100.1" })),
    ).toBe("203.0.113.7");
  });

  it("falls back to the first forwarded address", () => {
    expect(clientAddress(headers({ "x-forwarded-for": "198.51.100.1, 10.0.0.1" }))).toBe(
      "198.51.100.1",
    );
  });

  it("returns null without either header", () => {
    expect(clientAddress(headers({}))).toBeNull();
  });
});
