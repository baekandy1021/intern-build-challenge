import type { Assumptions } from "./assumptions";
import type { Incomplete, Listing, RentalResult, Verdict } from "./types";
import { missingFields } from "./validate";

// Standard fixed-rate mortgage payment: P * r / (1 - (1 + r)^-n), with monthly r and n.
export function monthlyPayment(principal: number, annualRate: number, years: number): number {
  const n = years * 12;
  if (principal <= 0) return 0;
  if (annualRate === 0) return principal / n;
  const r = annualRate / 12;
  return (principal * r) / (1 - Math.pow(1 + r, -n));
}

export function analyzeRental(l: Listing, a: Assumptions): RentalResult | Incomplete {
  const missing = missingFields(l, ["list_price", "repair_estimate", "rent_estimate_monthly"]);
  if (missing.length) return { ok: false, missing };

  const r = a.rental;
  const price = l.list_price!;
  const repairs = l.repair_estimate! * (1 + a.repairOverrun);
  const rent = l.rent_estimate_monthly!;

  // Step 1: net operating income (before any loan).
  const grossRentAnnual = rent * 12;
  const vacancyLoss = grossRentAnnual * r.vacancyPct;
  const effectiveIncome = grossRentAnnual - vacancyLoss;
  const management = effectiveIncome * r.managementPct;
  const maintenance = grossRentAnnual * r.maintenancePct;
  const propertyTax = price * r.propertyTaxPct;
  const insurance = r.insuranceAnnual;
  const operatingExpenses = management + maintenance + propertyTax + insurance;
  const noi = effectiveIncome - operatingExpenses;

  // Cap rate on all-in cost: Maya must pay for repairs before the house earns rent.
  const allInCost = price + repairs;
  const capRate = noi / allInCost;

  // Step 2: financing. Loan covers the purchase only; repairs are paid in cash.
  const loanAmount = price * (1 - r.downPaymentPct);
  const payment = monthlyPayment(loanAmount, r.interestRate, r.loanYears);
  const annualDebtService = payment * 12;
  const annualCashFlow = noi - annualDebtService;
  const buyClosingCosts = price * r.buyClosingPct;
  const cashInvested = price * r.downPaymentPct + buyClosingCosts + repairs;
  const cashOnCash = annualCashFlow / cashInvested;

  return {
    ok: true,
    allInCost,
    repairs,
    buyClosingCosts,
    grossRentAnnual,
    vacancyLoss,
    effectiveIncome,
    management,
    maintenance,
    propertyTax,
    insurance,
    operatingExpenses,
    noi,
    capRate,
    loanAmount,
    monthlyPayment: payment,
    annualDebtService,
    annualCashFlow,
    cashInvested,
    cashOnCash,
    rentToCost: rent / allInCost,
    verdict: rentalVerdict(cashOnCash, annualCashFlow, a),
  };
}

function rentalVerdict(coc: number, cashFlow: number, a: Assumptions): Verdict {
  if (cashFlow < 0) return "pass"; // losing money every month is never "ok"
  if (coc >= a.rental.strongCashOnCash) return "strong";
  if (coc >= a.rental.okCashOnCash) return "ok";
  return "pass";
}
