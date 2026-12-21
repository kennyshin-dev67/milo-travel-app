export type Split = { userId: string; amountMinor: number };

export function currencyExponent(currency = "USD") {
  try { return new Intl.NumberFormat("en", { style: "currency", currency: currency.toUpperCase() }).resolvedOptions().maximumFractionDigits ?? 2; }
  catch { return 2; }
}

export function minorToMajor(value: number, currency = "USD") {
  return value / 10 ** currencyExponent(currency);
}

export function parseMoneyToMinor(value: string, currency = "USD"): number | null {
  const normalized = value.trim();
  const exponent = currencyExponent(currency);
  const fractionPattern = exponent === 0 ? "" : `(?:\\.\\d{1,${exponent}})?`;
  if (!(new RegExp(`^\\d{1,8}${fractionPattern}$`).test(normalized))) return null;
  const [whole = "", fraction = ""] = normalized.split(".");
  const minor = Number(whole) * 10 ** exponent + Number(fraction.padEnd(exponent, "0"));
  return Number.isSafeInteger(minor) && minor > 0 ? minor : null;
}

export function parseNonnegativeMoneyToMinor(value: string, currency = "USD"): number | null {
  const normalized = value.trim();
  if (/^0(?:\.0+)?$/.test(normalized) && parseMoneyToMinor("1", currency) !== null) return 0;
  return parseMoneyToMinor(normalized, currency);
}

export function splitEqually(totalMinor: number, userIds: string[]): Split[] | null {
  const users = [...new Set(userIds)].sort();
  if (!Number.isSafeInteger(totalMinor) || totalMinor <= 0 || users.length === 0) return null;
  const base = Math.floor(totalMinor / users.length);
  let remainder = totalMinor % users.length;
  return users.map((userId) => ({ userId, amountMinor: base + (remainder-- > 0 ? 1 : 0) }));
}

export function splitByAmounts(totalMinor: number, amounts: Split[]): Split[] | null {
  if (amounts.length === 0 || new Set(amounts.map((item) => item.userId)).size !== amounts.length) return null;
  if (amounts.some((item) => !Number.isSafeInteger(item.amountMinor) || item.amountMinor < 0)) return null;
  if (amounts.reduce((sum, item) => sum + item.amountMinor, 0) !== totalMinor) return null;
  const payable = amounts.filter((item) => item.amountMinor > 0);
  return payable.length ? payable : null;
}

export function splitByPercent(totalMinor: number, percentages: { userId: string; basisPoints: number }[]): Split[] | null {
  if (percentages.length === 0 || new Set(percentages.map((item) => item.userId)).size !== percentages.length) return null;
  if (percentages.some((item) => !Number.isInteger(item.basisPoints) || item.basisPoints < 0)) return null;
  if (percentages.reduce((sum, item) => sum + item.basisPoints, 0) !== 10000) return null;
  const rows = percentages.map((item) => {
    const exact = totalMinor * item.basisPoints / 10000;
    const floor = Math.floor(exact);
    return { userId: item.userId, amountMinor: floor, fractional: exact - floor };
  });
  const remainder = totalMinor - rows.reduce((sum, item) => sum + item.amountMinor, 0);
  const order = [...rows].sort((a, b) => b.fractional - a.fractional || a.userId.localeCompare(b.userId));
  for (let index = 0; index < remainder; index += 1) order[index].amountMinor += 1;
  const split = rows.map(({ userId, amountMinor }) => ({ userId, amountMinor })).filter((item) => item.amountMinor > 0);
  return split.length ? split : null;
}

export function netBalances(expenses: { submittedById: string; status: string; splits: Split[] }[]) {
  const balances = new Map<string, number>();
  for (const expense of expenses) {
    if (expense.status === "DISPUTED" || expense.status === "REJECTED") continue;
    for (const split of expense.splits) {
      if (split.userId === expense.submittedById) continue;
      balances.set(split.userId, (balances.get(split.userId) ?? 0) - split.amountMinor);
      balances.set(expense.submittedById, (balances.get(expense.submittedById) ?? 0) + split.amountMinor);
    }
  }
  return balances;
}

export function savingsEstimate(totalMinor: number, participants: number) {
  if (!Number.isSafeInteger(totalMinor) || totalMinor <= 0 || !Number.isInteger(participants) || participants < 1) return null;
  const perPersonMinor = Math.ceil(totalMinor / participants);
  return { totalMinor, participants, perPersonMinor, savingsMinor: Math.max(0, totalMinor - perPersonMinor) };
}
