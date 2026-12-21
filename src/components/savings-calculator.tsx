"use client";

import { useMemo, useState } from "react";
import { minorToMajor, savingsEstimate } from "@/lib/expenses";

export function SavingsCalculator({ totalMinor, currentCount, maxCount, currency }: { totalMinor: number; currentCount: number; maxCount: number; currency: string }) {
  const [people, setPeople] = useState(Math.max(1, currentCount));
  const max = Math.max(currentCount, maxCount);
  const estimate = useMemo(() => savingsEstimate(totalMinor, people), [totalMinor, people]);
  if (!estimate || totalMinor <= 0) return null;
  const format = (minor: number) => new Intl.NumberFormat("en", { style: "currency", currency, maximumFractionDigits: 2 }).format(minorToMajor(minor, currency));
  return <section className="savings-calculator"><div className="savings-head"><div><div className="eyebrow"><span className="dot" /> Share the cost</div><h2>More travelers, more room for the good stuff.</h2></div><span className="pill">Estimate only</span></div><p className="savings-total">Estimated eligible shared cost <strong>{format(totalMinor)}</strong></p><label className="range-label" htmlFor="group-size"><span>Group size</span><strong>{people} {people === 1 ? "person" : "people"}</strong></label><input id="group-size" type="range" min={1} max={max} value={Math.min(people, max)} onChange={(event) => setPeople(Number(event.target.value))} /><div className="range-endpoints"><span>1 person</span><span>Up to {max}</span></div><div className="savings-result"><div><small>Estimated share per person</small><strong>{format(estimate.perPersonMinor)}</strong></div><div><small>Potential savings vs. paying alone</small><strong>{format(estimate.savingsMinor)}</strong></div></div><p className="form-note">An estimate based on the group size you selected. Actual costs depend on confirmed participants; no booking or savings are guaranteed.</p></section>;
}
