// A listing as it comes from the seed data / database. Any estimate can be missing.
export type Listing = {
  id: string;
  address: string;
  city: string;
  state: string;
  zip?: string | null;
  property_type?: string | null;
  beds?: number | null;
  baths?: number | null;
  sqft?: number | null;
  year_built?: number | null;
  list_price: number | null;
  arv_estimate: number | null;
  repair_estimate: number | null;
  rent_estimate_monthly: number | null;
  days_listed?: number | null;
  status?: string | null;
  source?: string | null;
};

export type Strategy = "flip" | "rental";

// "strong" = worth a closer look, "ok" = maybe at a lower price, "pass" = skip.
export type Verdict = "strong" | "ok" | "pass";

// Returned instead of numbers when a required field is missing or invalid.
// We never guess a missing estimate (e.g. treat missing repairs as $0).
export type Incomplete = { ok: false; missing: string[] };

export type FlipResult = {
  ok: true;
  // Cost side
  purchasePrice: number;
  repairs: number;
  buyClosingCosts: number;
  holdingCosts: number;
  totalCost: number;
  // Sale side
  arv: number;
  sellingCosts: number;
  netSaleProceeds: number;
  // Returns
  profit: number;
  returnOnCost: number; // profit / totalCost
  marginOnArv: number; // profit / arv: the cushion if the sale price comes in low
  maxOffer70: number; // 70% rule: 0.70 * ARV - repairs
  priceVs70: number; // listPrice - maxOffer70; positive means over the rule
  verdict: Verdict;
};

export type RentalResult = {
  ok: true;
  allInCost: number; // price + repairs
  repairs: number;
  buyClosingCosts: number;
  grossRentAnnual: number;
  vacancyLoss: number;
  effectiveIncome: number;
  management: number;
  maintenance: number;
  propertyTax: number;
  insurance: number;
  operatingExpenses: number;
  noi: number;
  capRate: number; // noi / allInCost
  loanAmount: number;
  monthlyPayment: number;
  annualDebtService: number;
  annualCashFlow: number;
  cashInvested: number; // down payment + closing + repairs
  cashOnCash: number; // annualCashFlow / cashInvested
  rentToCost: number; // monthly rent / allInCost (the "1% rule")
  verdict: Verdict;
};

export type FlagLevel = "warning" | "info";
// `short` fits on a card; `message` explains it on the house page.
// `only` marks a flag that matters to one strategy, such as sale price for flips.
export type Flag = { level: FlagLevel; short: string; message: string; only?: Strategy };
