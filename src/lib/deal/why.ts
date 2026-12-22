import { rankMetric, verdictFor, type ListingAnalysis } from "./analyze";
import type { Assumptions } from "./assumptions";
import { usd } from "./format";
import type { Strategy } from "./types";

// A user test showed people saving whatever was on top without reading why.
// These replace the rank number with a reason to choose one good house over another.

// How far the key estimate can fall before the deal makes nothing.
// null when it can't be judged or already loses money.
export function room(x: ListingAnalysis, strategy: Strategy, a: Assumptions): number | null {
  if (strategy === "flip") {
    if (!x.flip.ok || x.flip.profit <= 0) return null;
    return x.flip.profit / (1 - a.flip.sellingPct); // a lower sale price also lowers the selling fees
  }
  if (!x.rental.ok || x.rental.annualCashFlow <= 0) return null;
  const { vacancyPct, managementPct, maintenancePct } = a.rental;
  const keptPerDollar = (1 - vacancyPct) * (1 - managementPct) - maintenancePct;
  return keptPerDollar > 0 ? x.rental.annualCashFlow / 12 / keptPerDollar : null;
}

export function whyText(x: ListingAnalysis, strategy: Strategy, a: Assumptions): string | null {
  const amount = room(x, strategy, a);
  if (amount === null) return null;
  // Rounded down, because exact dollars would overstate how well the estimates are known.
  const about = (step: number) => usd(Math.floor(amount / step) * step);
  if (amount < (strategy === "flip" ? 1000 : 10)) return "Barely breaks even, with no room for the estimates to be wrong.";
  return strategy === "flip"
    ? `Could sell for about ${about(1000)} less than expected before you lose money.`
    : `Rent could be about ${about(10)} a month lower before you lose money.`;
}

const hasWarning = (x: ListingAnalysis) => x.flags.some((f) => f.level === "warning");

// What each house is best at, among those worth a look. Keyed by listing id.
export function standouts(xs: ListingAnalysis[], strategy: Strategy): Map<string, string[]> {
  const good = xs.filter((x) => verdictFor(x, strategy) === "strong");
  const money = (x: ListingAnalysis) =>
    strategy === "flip" ? (x.flip.ok ? x.flip.profit : 0) : x.rental.ok ? x.rental.annualCashFlow : 0;
  const metric = (x: ListingAnalysis) => rankMetric(x, strategy) ?? 0;

  const awards: [string, ListingAnalysis[], (x: ListingAnalysis) => number][] = [
    [strategy === "flip" ? "Biggest cushion" : "Best return", good, metric],
    [strategy === "flip" ? "Most profit" : "Most cash flow", good, money],
    ["Best with no warnings", good.filter((x) => !hasWarning(x)), metric],
    ["Lowest price", good, (x) => -(x.listing.list_price ?? Infinity)],
  ];

  const out = new Map<string, string[]>();
  for (const [label, houses, score] of awards) {
    if (houses.length < 2) continue; // "best" means nothing without a comparison
    const winner = houses.reduce((best, x) => (score(x) > score(best) ? x : best));
    out.set(winner.listing.id, [...(out.get(winner.listing.id) ?? []), label]);
  }
  return out;
}
