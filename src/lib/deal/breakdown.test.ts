import { expect, it } from "vitest";
import seed from "../../../data/properties.json";
import { DEFAULT_ASSUMPTIONS as A } from "./assumptions";
import { flipBreakdown, rentalBreakdown } from "./breakdown";
import { analyzeFlip } from "./flip";
import { analyzeRental } from "./rental";
import type { Listing } from "./types";

// Maya will add these up. Every section must sum to its total, for every listing.
it("every shown section adds up to its total", () => {
  for (const l of seed as Listing[]) {
    const f = analyzeFlip(l, A);
    const r = analyzeRental(l, A);
    if (!f.ok || !r.ok) throw new Error(`${l.id} should be computable`);
    for (const s of [...flipBreakdown(f, A), ...rentalBreakdown(r, A)]) {
      const sum = s.rows.filter((x) => !x.total).reduce((t, x) => t + x.amount, 0);
      expect(sum, `${l.id}: ${s.title}`).toBeCloseTo(s.rows.find((x) => x.total)!.amount, 4);
    }
  }
});
