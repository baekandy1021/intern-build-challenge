import { expect, it } from "vitest";
import seed from "../../../data/properties.json";
import { analyzeListing } from "./analyze";
import { DEFAULT_ASSUMPTIONS as A } from "./assumptions";
import type { Listing } from "./types";
import { room, standouts, whyText } from "./why";

const listings = seed as Listing[];
const all = listings.map((l) => analyzeListing(l, A));

it("room is exactly what brings the deal to zero, for every listing", () => {
  for (const x of all) {
    const l = x.listing;
    const sale = room(x, "flip", A);
    if (sale !== null) {
      const { flip } = analyzeListing({ ...l, arv_estimate: l.arv_estimate! - sale }, A);
      expect(flip.ok && flip.profit, `${l.id} flip`).toBeCloseTo(0, 4);
    }
    const rent = room(x, "rental", A);
    if (rent !== null) {
      const { rental } = analyzeListing({ ...l, rent_estimate_monthly: l.rent_estimate_monthly! - rent }, A);
      expect(rental.ok && rental.annualCashFlow, `${l.id} rental`).toBeCloseTo(0, 4);
    }
  }
});

it("explains the room in rounded dollars", () => {
  const ash = all.find((x) => x.listing.id === "P023")!; // 74,800 profit / 0.92 = 81,304
  expect(whyText(ash, "flip", A)).toBe("Could sell for about $81,000 less than expected before you lose money.");
});

it("says nothing about room for a house that already loses money", () => {
  expect(whyText(all.find((x) => x.listing.id === "P010")!, "flip", A)).toBeNull();
});

it("names what each good flip is best at", () => {
  const s = standouts(all, "flip");
  expect(s.get("P023")).toEqual(["Biggest cushion"]);
  expect(s.get("P021")).toEqual(["Most profit"]);
  expect(s.get("P004")).toEqual(["Best with no warnings"]);
  expect([...s.values()].flat()).toContain("Lowest price");
});

it("gives no awards when nothing is worth a look", () => {
  expect(standouts(all.filter((x) => x.listing.id === "P010"), "flip").size).toBe(0);
});
