import { verdictFor, type ListingAnalysis } from "./analyze";
import { pct, usd } from "./format";
import type { Strategy, Verdict } from "./types";

export type Metric = {
  label: string;
  values: string[];
  best: boolean[]; // which columns hold the best value; all false for a tie or a neutral row
};
export type Comparison = { strategy: Strategy; verdicts: (Verdict | null)[]; metrics: Metric[] };

type Spec = {
  label: string;
  get: (x: ListingAnalysis) => number | null;
  show: (n: number) => string;
  better?: "high" | "low"; // left out when neither is better
};

const flip = (pick: (f: Extract<ListingAnalysis["flip"], { ok: true }>) => number) => (x: ListingAnalysis) =>
  x.flip.ok ? pick(x.flip) : null;
const rental = (pick: (r: Extract<ListingAnalysis["rental"], { ok: true }>) => number) => (x: ListingAnalysis) =>
  x.rental.ok ? pick(x.rental) : null;

const SPECS: Record<Strategy, Spec[]> = {
  flip: [
    { label: "Profit", get: flip((f) => f.profit), show: usd, better: "high" },
    { label: "Cushion", get: flip((f) => f.marginOnArv), show: pct, better: "high" },
    { label: "Profit if repairs +20%", get: (x) => (x.flipStressed.ok ? x.flipStressed.profit : null), show: usd, better: "high" },
    { label: "Total cost", get: flip((f) => f.totalCost), show: usd, better: "low" },
    { label: "Worth a look up to", get: (x) => x.offer.flip, show: usd },
  ],
  rental: [
    { label: "Cash flow / month", get: rental((r) => r.annualCashFlow / 12), show: usd, better: "high" },
    { label: "Cash-on-cash", get: rental((r) => r.cashOnCash), show: pct, better: "high" },
    { label: "Cap rate", get: rental((r) => r.capRate), show: pct, better: "high" },
    { label: "Your cash needed", get: rental((r) => r.cashInvested), show: usd, better: "low" },
    { label: "Worth a look up to", get: (x) => x.offer.rental, show: usd },
  ],
};

export function compare(xs: ListingAnalysis[], strategy: Strategy): Comparison {
  return {
    strategy,
    verdicts: xs.map((x) => verdictFor(x, strategy)),
    metrics: SPECS[strategy].map((s) => {
      const nums = xs.map(s.get);
      const known = nums.filter((n): n is number => n !== null);
      const best = s.better === "high" ? Math.max(...known) : Math.min(...known);
      const tie = !s.better || known.every((n) => n === best);
      return {
        label: s.label,
        values: nums.map((n) => (n === null ? "?" : s.show(n))),
        best: nums.map((n) => !tie && n === best),
      };
    }),
  };
}
