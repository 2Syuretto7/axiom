/**
 * Passphrases as Bedrock makes them (lib/auth/passphrase-rules.ts): the
 * generator, the normalising and the strength guide.
 */
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  BITS_PER_WORD,
  checkPassphrase,
  estimateStrengthBits,
  generatePassphrase,
  GENERATED_WORDS,
  MIN_PASSPHRASE_LENGTH,
  SUGGESTED_STRENGTH_BITS,
  normalisePassphrase,
  secureRandomIndex,
  WORD_LIST,
  WORD_SET,
} from "@/lib/auth/passphrase-rules";

const word = fc.constantFrom(...WORD_LIST);

describe("the word list", () => {
  it("is the EFF long list: 7,776 distinct lowercase words", () => {
    expect(WORD_LIST).toHaveLength(7776);
    expect(WORD_SET.size).toBe(7776);
    expect(WORD_LIST.every((entry) => /^[a-z]+(-[a-z]+)?$/.test(entry))).toBe(true);
  });

  it("makes seven words worth at least 90 bits", () => {
    expect(GENERATED_WORDS * BITS_PER_WORD).toBeGreaterThanOrEqual(SUGGESTED_STRENGTH_BITS);
  });
});

describe("secureRandomIndex", () => {
  it("always lands in range", () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 2 ** 32 }), (n) => {
        const index = secureRandomIndex(n);
        return Number.isInteger(index) && index >= 0 && index < n;
      }),
    );
  });

  it("rejects impossible ranges", () => {
    expect(() => secureRandomIndex(0)).toThrow(RangeError);
    expect(() => secureRandomIndex(1.5)).toThrow(RangeError);
  });
});

describe("generatePassphrase", () => {
  it("draws seven words from the list, separated by single spaces", () => {
    for (let i = 0; i < 200; i++) {
      const passphrase = generatePassphrase();
      const words = passphrase.split(" ");
      expect(words).toHaveLength(GENERATED_WORDS);
      expect(words.every((entry) => WORD_SET.has(entry))).toBe(true);
      expect(normalisePassphrase(passphrase)).toBe(passphrase);
    }
  });

  it("uses the random source it is given for every word", () => {
    fc.assert(
      fc.property(fc.array(fc.nat({ max: 7775 }), { minLength: 7, maxLength: 7 }), (indices) => {
        let call = 0;
        const passphrase = generatePassphrase(() => indices[call++]);
        expect(passphrase).toBe(indices.map((index) => WORD_LIST[index]).join(" "));
      }),
    );
  });

  it("always passes the strength check when its words are distinct", () => {
    fc.assert(
      fc.property(fc.uniqueArray(word, { minLength: 7, maxLength: 7 }), (words) => {
        const verdict = checkPassphrase(words.join(" "));
        expect(verdict.ok).toBe(true);
      }),
    );
  });
});

describe("normalisePassphrase", () => {
  it("is idempotent", () => {
    fc.assert(
      fc.property(fc.string({ unit: "grapheme", maxLength: 80 }), (input) => {
        const once = normalisePassphrase(input);
        expect(normalisePassphrase(once)).toBe(once);
      }),
    );
  });

  it("ignores stray spaces, tabs and newlines around and between words", () => {
    fc.assert(
      fc.property(
        fc.array(word, { minLength: 1, maxLength: 8 }),
        fc.array(fc.constantFrom(" ", "  ", "\t", "\n", " \n "), { minLength: 9, maxLength: 9 }),
        (words, gaps) => {
          const messy = gaps[0] + words.map((entry, index) => entry + gaps[index + 1]).join("");
          expect(normalisePassphrase(messy)).toBe(words.join(" "));
        },
      ),
    );
  });

  it("folds compatibility characters, such as full-width letters", () => {
    expect(normalisePassphrase("ａｂａｃｕｓ")).toBe("abacus");
  });
});

describe("estimateStrengthBits", () => {
  it("never rewards repeating a word", () => {
    fc.assert(
      fc.property(fc.uniqueArray(word, { minLength: 1, maxLength: 8 }), (words) => {
        const once = estimateStrengthBits(words.join(" "));
        const twice = estimateStrengthBits([...words, ...words].join(" "));
        expect(twice).toBeCloseTo(once, 6);
      }),
    );
  });

  it("gives list words no credit for capital letters", () => {
    fc.assert(
      fc.property(fc.uniqueArray(word, { minLength: 1, maxLength: 8 }), (words) => {
        const lower = estimateStrengthBits(words.join(" "));
        const upper = estimateStrengthBits(words.map((entry) => entry.toUpperCase()).join(" "));
        expect(upper).toBeCloseTo(lower, 6);
      }),
    );
  });

  it("never decreases when a new word is added", () => {
    fc.assert(
      fc.property(fc.uniqueArray(word, { minLength: 2, maxLength: 9 }), (words) => {
        const shorter = estimateStrengthBits(words.slice(0, -1).join(" "));
        const longer = estimateStrengthBits(words.join(" "));
        expect(longer).toBeGreaterThan(shorter);
      }),
    );
  });

  it("still rates repetitive or common passphrases low", () => {
    for (const weak of ["password", "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa", "Tr0ub4dor&3"]) {
      expect(estimateStrengthBits(weak)).toBeLessThan(SUGGESTED_STRENGTH_BITS);
    }
  });
});

describe("checkPassphrase", () => {
  it("accepts any passphrase of 8 characters or more, however weak the guide rates it", () => {
    for (const chosen of [
      "password",
      "hunter22",
      "aaaaaaaa",
      "Tr0ub4dor&3",
      "correct horse battery staple",
      "कमल का फूल",
    ]) {
      expect(checkPassphrase(chosen)).toMatchObject({ ok: true });
    }
  });

  it("accepts every string of at least the minimum length", () => {
    fc.assert(
      fc.property(fc.string({ unit: "grapheme", minLength: 1, maxLength: 60 }), (input) => {
        const normalised = normalisePassphrase(input);
        const length = Array.from(normalised).length;
        if (length >= MIN_PASSPHRASE_LENGTH && normalised.length <= 256) {
          expect(checkPassphrase(input).ok).toBe(true);
        } else {
          expect(checkPassphrase(input).ok).toBe(false);
        }
      }),
    );
  });

  it("refuses an empty or too short passphrase with a plain reason", () => {
    expect(checkPassphrase("   ")).toMatchObject({ ok: false, reason: "Enter a passphrase." });
    expect(checkPassphrase("hunter2")).toMatchObject({
      ok: false,
      reason: "Use at least 8 characters.",
    });
  });

  it("counts characters as a person does, not UTF-16 units", () => {
    // Seven characters, ten UTF-16 units: still too short.
    expect(checkPassphrase("ab𝒳𝒴𝒵cd").ok).toBe(false);
  });

  it("accepts a long passphrase of your own", () => {
    expect(
      checkPassphrase("Monsoon 1987: we cycled to Kodaikanal with 3 friends & one map!").ok,
    ).toBe(true);
  });

  it("refuses anything over the length limit", () => {
    const verdict = checkPassphrase(Array.from({ length: 40 }, (_, i) => WORD_LIST[i]).join(" "));
    expect(verdict.ok).toBe(false);
  });
});
