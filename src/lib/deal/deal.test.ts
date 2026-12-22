import { describe, expect, it } from "vitest";
import seed from "../../../data/properties.json";
import { analyzeListing, rankListings, reasons } from "./analyze";
import { DEFAULT_ASSUMPTIONS as A } from "./assumptions";
import { analyzeFlip } from "./flip";
import { analyzeRental, monthlyPayment } from "./rental";
import type { FlipResult, Listing, RentalResult } from "./types";
import { dataFlags } from "./validate";

const listings = seed as Listing[];
const byId = (id: string) => listings.find((l) => l.id === id)!;
const P001 = byId("P001"); // $156k price, $254k ARV, $25k repairs, $2,660/mo rent

// Expected values below were worked out line by line before the code was written, not copied from its output.
// See docs/MATH.md for the same walkthrough.

describe("mortgage payment", () => {
  it("matches standard amortization tables", () => {
    expect(monthlyPayment(100_000, 0.06, 30)).toBeCloseTo(599.55, 2);
    expect(monthlyPayment(117_000, 0.075, 30)).toBeCloseTo(818.08, 1);
  });
  it("handles a 0% loan and a $0 loan", () => {
    expect(monthlyPayment(120_000, 0, 30)).toBeCloseTo(333.33, 2);
    expect(monthlyPayment(0, 0.075, 30)).toBe(0);
  });
});

describe("flip math (P001, worked example)", () => {
  const f = analyzeFlip(P001, A) as FlipResult;

  it("adds up every cost", () => {
    expect(f.buyClosingCosts).toBeCloseTo(3_120); // 2% of 156,000
    expect(f.holdingCosts).toBeCloseTo(9_360); // 1% x 6 months x 156,000
    expect(f.totalCost).toBeCloseTo(193_480); // 156,000 + 25,000 + 3,120 + 9,360
  });
  it("subtracts selling costs from the sale", () => {
    expect(f.sellingCosts).toBeCloseTo(20_320); // 8% of 254,000
    expect(f.netSaleProceeds).toBeCloseTo(233_680);
  });
  it("computes profit and returns", () => {
    expect(f.profit).toBeCloseTo(40_200);
    expect(f.returnOnCost).toBeCloseTo(40_200 / 193_480, 6); // 20.8%
    expect(f.marginOnArv).toBeCloseTo(40_200 / 254_000, 6); // 15.8%
    expect(f.verdict).toBe("strong");
  });
  it("applies the 70% rule", () => {
    expect(f.maxOffer70).toBeCloseTo(152_800); // 0.7 x 254,000 - 25,000
    expect(f.priceVs70).toBeCloseTo(3_200); // asking is $3,200 over
  });
  it("re-runs with repairs 20% over", () => {
    const s = analyzeFlip(P001, { ...A, repairOverrun: 0.2 }) as FlipResult;
    expect(s.repairs).toBeCloseTo(30_000);
    expect(s.profit).toBeCloseTo(35_200); // $5,000 less profit
  });
  it("flags a clear loser (P010: price + repairs > ARV)", () => {
    const f10 = analyzeFlip(byId("P010"), A) as FlipResult;
    // 256,000 + 41,000 + 5,120 + 15,360 = 317,480 cost; 275,000 - 22,000 = 253,000 back
    expect(f10.profit).toBeCloseTo(-64_480);
    expect(f10.verdict).toBe("pass");
  });
});

describe("rental math (P001, worked example)", () => {
  const r = analyzeRental(P001, A) as RentalResult;

  it("computes net operating income", () => {
    expect(r.grossRentAnnual).toBe(31_920);
    expect(r.vacancyLoss).toBeCloseTo(1_596);
    expect(r.effectiveIncome).toBeCloseTo(30_324);
    expect(r.management).toBeCloseTo(2_425.92);
    expect(r.maintenance).toBeCloseTo(3_192);
    expect(r.propertyTax).toBeCloseTo(2_808);
    expect(r.noi).toBeCloseTo(20_398.08);
  });
  it("computes cap rate on price + repairs", () => {
    expect(r.allInCost).toBe(181_000);
    expect(r.capRate).toBeCloseTo(20_398.08 / 181_000, 6); // 11.3%
  });
  it("computes cash-on-cash with the loan", () => {
    expect(r.loanAmount).toBe(117_000);
    expect(r.annualDebtService).toBeCloseTo(9_817, 0);
    expect(r.cashInvested).toBeCloseTo(67_120); // 39,000 down + 3,120 closing + 25,000 repairs
    expect(r.annualCashFlow).toBeCloseTo(10_581, 0);
    expect(r.cashOnCash).toBeCloseTo(0.1576, 3); // 15.8%
    expect(r.verdict).toBe("strong");
  });
  it("never calls a deal that loses money monthly 'ok'", () => {
    const pricey = { ...P001, rent_estimate_monthly: 900 };
    const res = analyzeRental(pricey, A) as RentalResult;
    expect(res.annualCashFlow).toBeLessThan(0);
    expect(res.verdict).toBe("pass");
  });
});

describe("missing or bad data", () => {
  it("refuses to compute instead of guessing", () => {
    const noRent = { ...P001, rent_estimate_monthly: null };
    expect(analyzeRental(noRent, A)).toEqual({ ok: false, missing: ["rent estimate"] });
    expect(analyzeFlip(noRent, A).ok).toBe(true); // flip doesn't need rent
  });
  it("rejects zero or negative prices, but allows $0 repairs", () => {
    expect(analyzeFlip({ ...P001, list_price: 0 }, A)).toEqual({ ok: false, missing: ["price"] });
    expect(analyzeFlip({ ...P001, repair_estimate: 0 }, A).ok).toBe(true);
    expect(analyzeFlip({ ...P001, repair_estimate: -5 }, A).ok).toBe(false);
  });
  it("explains why it can't judge", () => {
    const x = analyzeListing({ ...P001, arv_estimate: null }, A);
    expect(reasons(x, "flip")).toEqual(["Can't judge: missing after-repair value"]);
  });
  it("produces finite numbers for every seed listing", () => {
    for (const l of listings) {
      for (const res of [analyzeFlip(l, A), analyzeRental(l, A)]) {
        expect(res.ok).toBe(true);
        for (const v of Object.values(res)) if (typeof v === "number") expect(Number.isFinite(v)).toBe(true);
      }
    }
  });
});

describe("data flags", () => {
  const msgs = (id: string) => dataFlags(byId(id)).map((f) => f.message);
  it("catches suspicious listings in the seed data", () => {
    expect(msgs("P001").some((m) => m.includes("More baths than beds"))).toBe(true);
    expect(msgs("P007").some((m) => m.includes("only 1 bath"))).toBe(true);
    expect(msgs("P029").some((m) => m.includes("very tight"))).toBe(true);
    expect(msgs("P023").some((m) => m.includes("1.9× the price"))).toBe(true);
    expect(msgs("P009").some((m) => m.includes("Pending"))).toBe(true);
  });
  it("leaves a normal listing alone", () => {
    expect(dataFlags(byId("P006"))).toEqual([]);
  });
});

describe("ranking", () => {
  const all = listings.map((l) => analyzeListing(l, A));

  it("puts strong deals first and clear losers after", () => {
    const ids = rankListings(all, "flip").map((x) => x.listing.id);
    expect(ids.indexOf("P001")).toBeLessThan(ids.indexOf("P010"));
    expect(ids.at(-1)).toBe("P014"); // biggest loss: ARV barely above price, $36k repairs
  });
  it("ranks the same houses differently per strategy", () => {
    const flip = rankListings(all, "flip").map((x) => x.listing.id);
    const rental = rankListings(all, "rental").map((x) => x.listing.id);
    expect(flip).not.toEqual(rental);
  });
  it("puts listings it can't judge last", () => {
    const broken = analyzeListing({ ...P001, id: "X", rent_estimate_monthly: null }, A);
    const ranked = rankListings([broken, ...all], "rental");
    expect(ranked.at(-1)!.listing.id).toBe("X");
  });
  it("gives plain-English reasons", () => {
    const x = analyzeListing(P001, A);
    expect(reasons(x, "flip")).toEqual([
      "$40,200 profit after all costs",
      "15.8% cushion if it sells for less than expected",
      "Worth a look up to $157,900 (asking leaves $1,900 of room)",
      "Still makes $35,200 if repairs cost 20% more",
    ]);
  });
});
