import { describe, expect, it } from "vitest";
import { DEMO_BIO_PREFIX } from "@/systems/demo-profiles/generator";
import { isDemoCommunity, isTestBio } from "@/lib/core/test-content";

describe("test content", () => {
  it("flags seeded profiles and demo communities only", () => {
    expect(isTestBio(`${DEMO_BIO_PREFIX} Hola`)).toBe(true);
    expect(isTestBio("I run a demo day")).toBe(false);
    expect(isDemoCommunity({ slug: "miami-creators-demo" })).toBe(true);
    expect(isDemoCommunity({ slug: "democracy-builders" })).toBe(false);
  });
});
