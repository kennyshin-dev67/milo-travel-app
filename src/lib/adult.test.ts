import { describe, expect, it } from "vitest";
import { ageOnDate, ageRangeFor } from "@/lib/adult";

describe("adult eligibility date math", () => {
  it("requires the eighteenth birthday to have arrived", () => {
    expect(ageOnDate("2008-11-14", new Date("2026-11-13T23:59:00Z"))).toBe(17);
    expect(ageOnDate("2008-11-13", new Date("2026-11-13T00:01:00Z"))).toBe(18);
  });

  it("uses a date-only UTC calculation", () => {
    expect(ageOnDate("2000-01-01", new Date("2026-01-01T00:30:00Z"))).toBe(26);
  });

  it("stores only a broad age range", () => {
    expect(ageRangeFor(18)).toBe("18–24");
    expect(ageRangeFor(29)).toBe("25–29");
    expect(ageRangeFor(30)).toBe("30–34");
    expect(ageRangeFor(42)).toBe("40+");
  });
});
