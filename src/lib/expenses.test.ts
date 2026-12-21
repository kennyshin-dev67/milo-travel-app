import { describe, expect, it } from "vitest";
import { minorToMajor, netBalances, parseMoneyToMinor, savingsEstimate, splitByAmounts, splitByPercent, splitEqually } from "@/lib/expenses";

describe("shared expense math", () => {
  it("parses currencies as integer minor units", () => {
    expect(parseMoneyToMinor("12.5")).toBe(1250);
    expect(parseMoneyToMinor("0.01")).toBe(1);
    expect(parseMoneyToMinor("1.234")).toBeNull();
    expect(parseMoneyToMinor("-4.00")).toBeNull();
    expect(parseMoneyToMinor("2500", "JPY")).toBe(2500);
    expect(parseMoneyToMinor("2500.0", "JPY")).toBeNull();
    expect(minorToMajor(2500, "JPY")).toBe(2500);
  });
  it("splits odd cents fairly and deterministically", () => {
    expect(splitEqually(1001, ["c", "a", "b"])).toEqual([{ userId: "a", amountMinor: 334 }, { userId: "b", amountMinor: 334 }, { userId: "c", amountMinor: 333 }]);
  });
  it("requires custom amount shares to total the full amount", () => {
    expect(splitByAmounts(1000, [{ userId: "a", amountMinor: 450 }, { userId: "b", amountMinor: 550 }])).not.toBeNull();
    expect(splitByAmounts(1000, [{ userId: "a", amountMinor: 450 }, { userId: "b", amountMinor: 500 }])).toBeNull();
  });
  it("uses largest remainders so percentage splits conserve every cent", () => {
    const split = splitByPercent(1001, [{ userId: "a", basisPoints: 3333 }, { userId: "b", basisPoints: 3333 }, { userId: "c", basisPoints: 3334 }]);
    expect(split?.reduce((sum, item) => sum + item.amountMinor, 0)).toBe(1001);
  });
  it("excludes disputed expenses from the current balance view", () => {
    const balances = netBalances([{ submittedById: "a", status: "SUBMITTED", splits: [{ userId: "a", amountMinor: 1000 }, { userId: "b", amountMinor: 500 }, { userId: "c", amountMinor: 500 }] }, { submittedById: "b", status: "DISPUTED", splits: [{ userId: "a", amountMinor: 300 }, { userId: "b", amountMinor: 300 }] }]);
    expect(balances.get("a")).toBe(1000);
    expect(balances.get("b")).toBe(-500);
    expect(balances.get("c")).toBe(-500);
  });
  it("makes shared savings explicit, rounded up for per-person estimates", () => {
    expect(savingsEstimate(10001, 4)).toEqual({ totalMinor: 10001, participants: 4, perPersonMinor: 2501, savingsMinor: 7500 });
  });
});
