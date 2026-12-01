import { describe, expect, it } from "vitest";
import { findSecrets } from "../../scripts/check-secrets.mjs";

describe("secret check", () => {
  it("spots an Anthropic key", () => {
    const fake = ["sk", "ant", "api03", "x".repeat(30)].join("-");
    expect(findSecrets(`const k = "${fake}"`)).toContain("Anthropic API key");
  });

  it("spots a database URL with a password", () => {
    const url = ["postgresql://user", "pa55word@host/db"].join(":");
    expect(findSecrets(url)).toContain("database URL with a password");
  });

  it("ignores throwaway databases on localhost", () => {
    const url = ["postgres://postgres", "postgres@localhost:5432/axiom"].join(":");
    expect(findSecrets(url)).toEqual([]);
  });

  it("spots a literal secret value from the environment", () => {
    expect(findSecrets("abc setup-value-123 def", [["SETUP_TOKEN", "setup-value-123"]])).toEqual([
      "value of SETUP_TOKEN",
    ]);
  });

  it("passes ordinary code", () => {
    expect(findSecrets(`process.env.ANTHROPIC_API_KEY`)).toEqual([]);
  });
});
