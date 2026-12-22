import type { Flag, Listing } from "./types";

const LABELS: Record<string, string> = {
  list_price: "price",
  arv_estimate: "after-repair value",
  repair_estimate: "repair estimate",
  rent_estimate_monthly: "rent estimate",
};

// Fields that are missing, not numbers, or not positive. Repairs may be $0, nothing else may.
export function missingFields(l: Listing, fields: (keyof Listing)[]): string[] {
  return fields
    .filter((f) => {
      const v = l[f];
      if (typeof v !== "number" || !Number.isFinite(v)) return true;
      return f === "repair_estimate" ? v < 0 : v <= 0;
    })
    .map((f) => LABELS[f] ?? String(f));
}

// Things that look odd in the listing itself. They don't change the math;
// they tell Maya which inputs to double-check before trusting the numbers.
export function dataFlags(l: Listing): Flag[] {
  const flags: Flag[] = [];
  const { beds, baths, sqft, list_price: price, arv_estimate: arv } = l;

  if (beds != null && baths != null && beds > 0) {
    if (baths > beds) {
      flags.push({ level: "warning", short: "Check the bed and bath count", message: `More baths than beds (${beds} bd / ${baths} ba). Check the listing.` });
    }
    if (beds >= 4 && baths <= 1) {
      flags.push({ level: "warning", short: "Check the bed and bath count", message: `${beds} beds but only ${baths} bath. Check the listing; rent may be lower than estimated.` });
    }
  }

  if (beds != null && sqft != null && beds > 0 && sqft / beds < 250) {
    flags.push({ level: "warning", short: "Check the size", message: `${beds} beds in ${sqft.toLocaleString("en-US")} sq ft is very tight. Size or bed count may be wrong.` });
  }

  if (price != null && arv != null && price > 0 && arv / price >= 1.8) {
    flags.push({ level: "warning", only: "flip", short: "Check the sale price", message: `After-repair value is ${(arv / price).toFixed(1)}× the price. Verify with comparable sales before trusting the profit.` });
  }

  if (l.status === "Pending") {
    flags.push({ level: "info", short: "Under contract", message: "Already under contract (Pending). May not be available." });
  }

  if (l.days_listed != null && l.days_listed >= 60) {
    flags.push({ level: "info", short: "Listed 60+ days", message: `On the market ${l.days_listed} days. Seller may take a lower offer.` });
  }

  return flags;
}
