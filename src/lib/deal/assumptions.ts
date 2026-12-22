// Every number the math depends on lives here, with a plain-English reason.
// These are starting defaults; the app lets Maya change them.

export type FlipAssumptions = {
  buyClosingPct: number; // of purchase price
  holdingMonths: number; // time to renovate and sell
  holdingPctPerMonth: number; // of purchase price: loan interest, taxes, insurance, utilities
  sellingPct: number; // of ARV: agent commission + seller closing costs
  strongMargin: number; // margin on ARV at or above this = "strong"
  okMargin: number; // at or above this = "ok", below = "pass"
};

export type RentalAssumptions = {
  vacancyPct: number; // of gross rent
  managementPct: number; // of effective income (rent actually collected)
  maintenancePct: number; // of gross rent: repairs + saving for roof, HVAC, etc.
  propertyTaxPct: number; // of purchase price, per year
  insuranceAnnual: number; // dollars per year
  buyClosingPct: number; // of purchase price
  downPaymentPct: number; // of purchase price
  interestRate: number; // annual
  loanYears: number;
  strongCashOnCash: number; // at or above this = "strong"
  okCashOnCash: number; // at or above this = "ok", below = "pass"
};

export type Assumptions = {
  flip: FlipAssumptions;
  rental: RentalAssumptions;
  // Stress test: 0.2 means "what if repairs cost 20% more than estimated".
  repairOverrun: number;
};

export const DEFAULT_ASSUMPTIONS: Assumptions = {
  flip: {
    buyClosingPct: 0.02, // typical buyer closing costs are 2-3%
    holdingMonths: 6, // ~3-4 months of work plus ~2 months to sell
    holdingPctPerMonth: 0.01, // common investor rule of thumb
    sellingPct: 0.08, // ~5-6% commission + ~2% closing
    strongMargin: 0.15, // investors commonly want a 15%+ cushion
    okMargin: 0.08,
  },
  rental: {
    vacancyPct: 0.05, // ~2.5 empty weeks a year
    managementPct: 0.08, // property managers charge ~8-10%
    maintenancePct: 0.1,
    propertyTaxPct: 0.018, // varies by state; TX/IN/GA/TN/MO in this data run ~1-2%
    insuranceAnnual: 1500,
    buyClosingPct: 0.02,
    downPaymentPct: 0.25, // investment-property loans usually need 20-25%
    interestRate: 0.075,
    loanYears: 30,
    strongCashOnCash: 0.1,
    okCashOnCash: 0.05,
  },
  repairOverrun: 0,
};
