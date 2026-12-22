import type { Assumptions } from "./assumptions";
import type { FlipResult, Incomplete, Listing, Verdict } from "./types";
import { missingFields } from "./validate";

export function analyzeFlip(l: Listing, a: Assumptions): FlipResult | Incomplete {
  const missing = missingFields(l, ["list_price", "arv_estimate", "repair_estimate"]);
  if (missing.length) return { ok: false, missing };

  const f = a.flip;
  const purchasePrice = l.list_price!;
  const arv = l.arv_estimate!;
  const repairs = l.repair_estimate! * (1 + a.repairOverrun);

  const buyClosingCosts = purchasePrice * f.buyClosingPct;
  const holdingCosts = purchasePrice * f.holdingPctPerMonth * f.holdingMonths;
  const totalCost = purchasePrice + repairs + buyClosingCosts + holdingCosts;

  const sellingCosts = arv * f.sellingPct;
  const netSaleProceeds = arv - sellingCosts;

  const profit = netSaleProceeds - totalCost;
  const marginOnArv = profit / arv;

  // The 70% rule uses the repair estimate as given (with any overrun applied),
  // and compares against asking price.
  const maxOffer70 = 0.7 * arv - repairs;

  return {
    ok: true,
    purchasePrice,
    repairs,
    buyClosingCosts,
    holdingCosts,
    totalCost,
    arv,
    sellingCosts,
    netSaleProceeds,
    profit,
    returnOnCost: profit / totalCost,
    marginOnArv,
    maxOffer70,
    priceVs70: purchasePrice - maxOffer70,
    verdict: flipVerdict(marginOnArv, a),
  };
}

function flipVerdict(margin: number, a: Assumptions): Verdict {
  if (margin >= a.flip.strongMargin) return "strong";
  if (margin >= a.flip.okMargin) return "ok";
  return "pass";
}
