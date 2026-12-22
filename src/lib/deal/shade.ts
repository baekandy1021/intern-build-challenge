import { rankMetric, verdictFor, type ListingAnalysis } from "./analyze";
import type { Assumptions } from "./assumptions";
import type { Strategy } from "./types";

// Paint-chip colors. Green deepens with the return, on a fixed scale, so the same
// shade means the same strength on every screen. Text colors keep at least 4.5:1 contrast.
export type Shade = { background: string; color: string };

const INK = "#14231c";
// [times the "Worth a look" cutoff, shade]: for flips, 1.5 means a 22.5% cushion.
const GREENS: [number, Shade][] = [
  [1.8, { background: "#07563a", color: "#ffffff" }],
  [1.5, { background: "#0f6b49", color: "#ffffff" }],
  [1.3, { background: "#1b7a54", color: "#ffffff" }],
  [1.15, { background: "#7fc4a2", color: INK }],
  [0, { background: "#a9d9c1", color: INK }],
];
const MAYBE: Shade = { background: "#f0c04a", color: INK };
const SKIP: Shade = { background: "#d3d7d5", color: INK };

export function shadeFor(x: ListingAnalysis, strategy: Strategy, a: Assumptions): Shade {
  const verdict = verdictFor(x, strategy);
  if (verdict === "ok") return MAYBE;
  if (verdict !== "strong") return SKIP;
  const cutoff = strategy === "flip" ? a.flip.strongMargin : a.rental.strongCashOnCash;
  const times = rankMetric(x, strategy)! / cutoff;
  return GREENS.find(([min]) => times >= min)![1];
}
