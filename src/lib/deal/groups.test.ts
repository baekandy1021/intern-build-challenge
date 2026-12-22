import { expect, it } from "vitest";
import seed from "../../../data/properties.json";
import { analyzeListing, rankListings, verdictFor, warningsFor } from "./analyze";
import { DEFAULT_ASSUMPTIONS as A } from "./assumptions";
import { groupPicks } from "./groups";
import type { Listing } from "./types";

const all = (seed as Listing[]).map((l) => analyzeListing(l, A));

for (const s of ["flip", "rental"] as const) {
  const ranked = rankListings(all, s);
  const groups = groupPicks(ranked, s);

  it(`${s}: the first three are strong, available and have no warnings`, () => {
    expect(groups[0].title).toBe("Start here");
    const top = groups[0].houses.slice(0, 3);
    expect(top).toHaveLength(3);
    for (const x of top) {
      expect(verdictFor(x, s)).toBe("strong");
      expect(x.listing.status).not.toBe("Pending");
      expect(warningsFor(x, s)).toEqual([]);
    }
  });

  it(`${s}: every pick is shown exactly once, in ranked order within its group`, () => {
    const shown = groups.flatMap((g) => g.houses);
    expect(new Set(shown).size).toBe(shown.length);
    expect(shown.length).toBe(ranked.filter((x) => verdictFor(x, s) !== "pass").length);
    for (const g of groups) expect(g.houses).toEqual(ranked.filter((x) => g.houses.includes(x)));
  });
}
