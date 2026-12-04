import type { Project } from "@playwright/test";
import { describe, expect, it } from "vitest";
import { forPart, partFor } from "@/tests/e2e/support/parts";

const PROJECTS: Project[] = [
  { name: "preview" },
  { name: "setup" },
  { name: "fresh", dependencies: ["setup"] },
  { name: "phone", dependencies: ["fresh"] },
  { name: "tablet", dependencies: ["fresh"] },
  { name: "laptop", dependencies: ["fresh"] },
  { name: "account", dependencies: ["phone", "tablet", "laptop"] },
];

const shape = (projects: Project[]) =>
  Object.fromEntries(projects.map((p) => [p.name, p.dependencies ?? []]));

describe("end-to-end parts", () => {
  it("runs every project, in order, when no part is named", () => {
    expect(forPart(PROJECTS, undefined)).toBe(PROJECTS);
  });

  it("leaves the account tests off the page machines", () => {
    expect(shape(forPart(PROJECTS, "pages"))).toEqual({
      preview: [],
      setup: [],
      fresh: ["setup"],
      phone: ["fresh"],
      tablet: ["fresh"],
      laptop: ["fresh"],
    });
  });

  it("runs the account tests on their own machine, straight after the setup", () => {
    expect(shape(forPart(PROJECTS, "account"))).toEqual({ setup: [], account: ["setup"] });
  });

  it("runs only the signed-out checks against a preview", () => {
    expect(shape(forPart(PROJECTS, "preview"))).toEqual({ preview: [] });
    expect(partFor({ BASE_URL: "https://example.test" })).toBe("preview");
    expect(partFor({ E2E_PART: "account", BASE_URL: "https://example.test" })).toBe("account");
    expect(partFor({})).toBeUndefined();
  });

  it("refuses a part it does not know", () => {
    expect(() => forPart(PROJECTS, "everything")).toThrow(/E2E_PART/);
  });
});
