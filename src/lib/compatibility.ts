export type CompatibilityProfile = {
  destination?: string | null;
  startDate?: Date | string | null;
  endDate?: Date | string | null;
  budgetMin?: number | null;
  budgetMax?: number | null;
  budgetCurrency?: string | null;
  interests?: string[];
  travelStyle?: string[];
};

export type CompatibilityResult = { score: number | null; reasons: string[] };

const lower = (value: string) => value.trim().toLocaleLowerCase("en");
const dateValue = (value: Date | string | null | undefined) => value ? new Date(value).getTime() : null;

export function scoreCompatibility(a: CompatibilityProfile, b: CompatibilityProfile): CompatibilityResult {
  // Destination and date alignment are core to travel compatibility. Missing either means we do not guess a score.
  if (!a.destination?.trim() || !b.destination?.trim() || !a.startDate || !a.endDate || !b.startDate || !b.endDate) return { score: null, reasons: [] };
  const destination = lower(a.destination) === lower(b.destination) ? 100 : 0;
  const aStart = dateValue(a.startDate)!; const aEnd = dateValue(a.endDate)!;
  const bStart = dateValue(b.startDate)!; const bEnd = dateValue(b.endDate)!;
  const overlapDays = Math.max(0, Math.min(aEnd, bEnd) - Math.max(aStart, bStart));
  const span = Math.max(1, Math.min(aEnd - aStart, bEnd - bStart));
  const date = overlapDays > 0 ? Math.min(100, Math.round(overlapDays / span * 100)) : 0;
  const sameCurrency = !a.budgetCurrency || !b.budgetCurrency || a.budgetCurrency === b.budgetCurrency;
  const rangesKnown = a.budgetMin != null && a.budgetMax != null && b.budgetMin != null && b.budgetMax != null;
  const budget = !sameCurrency || !rangesKnown ? null : (() => {
    const overlap = Math.max(0, Math.min(a.budgetMax!, b.budgetMax!) - Math.max(a.budgetMin!, b.budgetMin!));
    const total = Math.max(a.budgetMax!, b.budgetMax!) - Math.min(a.budgetMin!, b.budgetMin!);
    return total === 0 ? 100 : Math.round(overlap / total * 100);
  })();
  const commonInterests = (a.interests ?? []).filter((interest) => (b.interests ?? []).some((value) => lower(value) === lower(interest)));
  const interestScore = Math.round(commonInterests.length / Math.max(1, new Set([...(a.interests ?? []), ...(b.interests ?? [])].map(lower)).size) * 100);
  const commonStyles = (a.travelStyle ?? []).filter((style) => (b.travelStyle ?? []).some((value) => lower(value) === lower(style)));
  const styleScore = Math.round(commonStyles.length / Math.max(1, new Set([...(a.travelStyle ?? []), ...(b.travelStyle ?? [])].map(lower)).size) * 100);
  const dimensions: { value: number; weight: number }[] = [{ value: destination, weight: 25 }, { value: date, weight: 25 }, { value: budget, weight: 20 }, { value: interestScore, weight: 15 }, { value: styleScore, weight: 15 }].flatMap((item) => item.value === null ? [] : [{ value: item.value, weight: item.weight }]);
  const totalWeight = dimensions.reduce((sum, item) => sum + item.weight, 0);
  const score = Math.round(dimensions.reduce((sum, item) => sum + item.value * item.weight, 0) / totalWeight);
  const reasons: string[] = [];
  if (destination === 100) reasons.push("Same destination");
  if (date > 0) reasons.push("Travel dates overlap");
  if (budget !== null && budget >= 50) reasons.push("Similar budget range");
  if (commonInterests.length) reasons.push(`${commonInterests.length} shared interest${commonInterests.length === 1 ? "" : "s"}`);
  if (commonStyles.length) reasons.push(`${commonStyles.length} shared travel style${commonStyles.length === 1 ? "" : "s"}`);
  return { score, reasons };
}
