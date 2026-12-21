import { describe, expect, it } from "vitest";
import { scoreCompatibility } from "@/lib/compatibility";

describe("explainable compatibility", () => {
  const base = { destination: "Tokyo", startDate: "2027-04-01", endDate: "2027-04-08", budgetMin: 500, budgetMax: 1200, budgetCurrency: "USD", interests: ["Food", "Museums"], travelStyle: ["Relaxed pace"] };
  it("scores overlapping preferences and explains the score", () => {
    const result = scoreCompatibility(base, { ...base, destination: " tokyo ", interests: ["food", "Hiking"] });
    expect(result.score).not.toBeNull();
    expect(result.reasons).toContain("Same destination");
    expect(result.reasons).toContain("Travel dates overlap");
    expect(result.reasons).toContain("1 shared interest");
  });
  it("returns no score when core travel information is missing", () => {
    expect(scoreCompatibility(base, { ...base, destination: null }).score).toBeNull();
  });
  it("does not compare budgets across currencies", () => {
    const result = scoreCompatibility(base, { ...base, budgetCurrency: "EUR", interests: [], travelStyle: [] });
    expect(result.score).not.toBeNull();
    expect(result.reasons).not.toContain("Similar budget range");
  });
  it("weights partly overlapping dates lower than exact overlap", () => {
    const exact = scoreCompatibility(base, base).score;
    const partial = scoreCompatibility(base, { ...base, startDate: "2027-04-05", endDate: "2027-04-10" }).score;
    expect(partial).toBeLessThan(exact!);
  });
});
