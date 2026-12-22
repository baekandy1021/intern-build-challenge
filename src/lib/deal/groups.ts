import { verdictFor, warningsFor, type ListingAnalysis } from "./analyze";
import type { Strategy } from "./types";

export type Group = { title: string; houses: ListingAnalysis[] };

// In user tests people saved the top three and skipped the warnings. So the top of the
// list is kept for houses that are available and have nothing odd in their data.
// Order within each group is unchanged. Houses to skip are left out.
export function groupPicks(ranked: ListingAnalysis[], strategy: Strategy): Group[] {
  const groups: Group[] = [
    { title: "Start here", houses: [] },
    { title: "Check the numbers first", houses: [] },
    { title: "Maybe, for a lower price", houses: [] },
    { title: "Already under contract", houses: [] },
  ];
  for (const x of ranked) {
    const verdict = verdictFor(x, strategy);
    if (verdict !== "strong" && verdict !== "ok") continue;
    const i =
      x.listing.status === "Pending" ? 3 : verdict === "ok" ? 2 : warningsFor(x, strategy).length ? 1 : 0;
    groups[i].houses.push(x);
  }
  return groups.filter((g) => g.houses.length > 0);
}
