import { describe, expect, it } from "vitest";
import { clockShort, clockWords } from "@/lib/learn/clock-words";

describe("a timed question's time in words", () => {
  it("says seconds under a minute, then minutes and seconds", () => {
    expect(clockShort(20)).toBe("20 s");
    expect(clockShort(45)).toBe("45 s");
    expect(clockShort(60)).toBe("1 min");
    expect(clockShort(75)).toBe("1 min 15 s");
    expect(clockShort(210)).toBe("3 min 30 s");
    expect(clockWords(20)).toBe("20 seconds");
    expect(clockWords(60)).toBe("1 minute");
    expect(clockWords(90)).toBe("1 minute 30 seconds");
    expect(clockWords(180)).toBe("3 minutes");
    expect(clockWords(210)).toBe("3 minutes 30 seconds");
  });
});
