import { describe, expect, it } from "vitest";
import seed from "../../../data/properties.json";
import { analyzeListing, offerText, verdictFor } from "./analyze";
import { DEFAULT_ASSUMPTIONS as A } from "./assumptions";
import { maxOffer } from "./offer";
import type { Listing, Strategy } from "./types";

const listings = seed as Listing[];
const P001 = listings.find((l) => l.id === "P001")!;
const both: Strategy[] = ["flip", "rental"];

describe("max offer", () => {
  it("matches a worked example (P001 flip)", () => {
    // Keep 15% of 254,000 = 38,100. After 8% selling fees and 25,000 repairs, 170,580 is left.
    // Each $1 of price costs $1.08 with buying and holding, so 170,580 / 1.08 = 157,944.
    expect(maxOffer(P001, "flip", A)).toBe(157_900);
  });

  // Checks the solved formula against the original one, instead of against itself.
  it("is exactly where the verdict changes, for every listing", () => {
    for (const l of listings)
      for (const s of both) {
        const offer = maxOffer(l, s, A)!;
        expect(offer, l.id).toBeGreaterThan(0);
        const at = (list_price: number) => verdictFor(analyzeListing({ ...l, list_price }, A), s);
        expect(at(offer), `${l.id} ${s} at offer`).toBe("strong");
        expect(at(offer + 101), `${l.id} ${s} above offer`).not.toBe("strong");
      }
  });

  it("handles missing estimates and hopeless houses", () => {
    expect(maxOffer({ ...P001, arv_estimate: null }, "flip", A)).toBeNull();
    expect(maxOffer({ ...P001, arv_estimate: 10_000 }, "flip", A)).toBe(0);
    expect(maxOffer({ ...P001, rent_estimate_monthly: 100 }, "rental", A)).toBe(0);
  });
});

it("says what to do about the asking price", () => {
  const text = (l: Listing) => offerText(analyzeListing(l, A), "flip");
  expect(text(P001)).toBe("Worth a look up to $157,900 (asking leaves $1,900 of room)");
  expect(text({ ...P001, list_price: 200_000 })).toBe("Worth a look at $157,900 or less (21% below asking)");
  expect(text({ ...P001, arv_estimate: 10_000 })).toBe("Not worth a look at any price");
  expect(text({ ...P001, arv_estimate: null })).toBeNull();
});
