import { afterEach, describe, expect, it } from "vitest";
import { canUseProtectedMatching, isLocalTestVerificationEnabled } from "@/lib/access";

describe("protected matching access", () => {
  const environment = process.env as Record<string, string | undefined>;
  afterEach(() => { delete environment.IDENTITY_PROVIDER; environment.NODE_ENV = "test"; });
  it("accepts provider-verified users", () => expect(canUseProtectedMatching("VERIFIED")).toBe(true));
  it("accepts test verification only outside production", () => {
    environment.NODE_ENV = "development";
    expect(canUseProtectedMatching("TEST_VERIFIED")).toBe(true);
    environment.NODE_ENV = "production";
    expect(canUseProtectedMatching("TEST_VERIFIED")).toBe(false);
  });
  it("requires explicit local-test configuration to provide the test flow", () => {
    environment.NODE_ENV = "development";
    environment.IDENTITY_PROVIDER = "local-test";
    expect(isLocalTestVerificationEnabled()).toBe(true);
    environment.NODE_ENV = "production";
    expect(isLocalTestVerificationEnabled()).toBe(false);
  });
});
