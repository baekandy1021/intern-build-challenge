import type { Assumptions } from "./assumptions";
import { monthlyPayment } from "./rental";
import type { Listing, Strategy } from "./types";
import { missingFields } from "./validate";

// The highest price at which a house is still "Worth a look": the return formulas
// in flip.ts and rental.ts, solved for price. Rounded down to $100 so the offer always qualifies.
// null = an estimate is missing. 0 = no price works.
export function maxOffer(l: Listing, strategy: Strategy, a: Assumptions): number | null {
  const needed = strategy === "flip" ? "arv_estimate" : "rent_estimate_monthly";
  if (missingFields(l, ["repair_estimate", needed]).length) return null;

  const repairs = l.repair_estimate! * (1 + a.repairOverrun);
  const raw = strategy === "flip" ? flipPrice(l.arv_estimate!, repairs, a) : rentalPrice(l.rent_estimate_monthly!, repairs, a);
  // The tiny nudge stops floating-point error from dropping an exact $100 to the one below.
  return Math.max(0, Math.floor(raw / 100 + 1e-9) * 100);
}

// margin x ARV = ARV - selling - repairs - price x (1 + buying % + holding %)
function flipPrice(arv: number, repairs: number, { flip: f }: Assumptions): number {
  const costPerDollar = 1 + f.buyClosingPct + f.holdingPctPerMonth * f.holdingMonths;
  return (arv * (1 - f.sellingPct - f.strongMargin) - repairs) / costPerDollar;
}

// target x cash invested = income - price x (tax % + yearly loan payment per $ of price)
function rentalPrice(rent: number, repairs: number, { rental: r }: Assumptions): number {
  const gross = rent * 12;
  const income = gross * (1 - r.vacancyPct) * (1 - r.managementPct) - gross * r.maintenancePct - r.insuranceAnnual;
  const loanPerDollar = monthlyPayment(1 - r.downPaymentPct, r.interestRate, r.loanYears) * 12;
  const cashPerDollar = r.downPaymentPct + r.buyClosingPct;
  return (income - r.strongCashOnCash * repairs) / (r.propertyTaxPct + loanPerDollar + r.strongCashOnCash * cashPerDollar);
}
