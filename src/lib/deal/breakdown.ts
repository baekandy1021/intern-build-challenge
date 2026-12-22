import type { Assumptions } from "./assumptions";
import { pct, usd } from "./format";
import type { FlipResult, RentalResult } from "./types";

// One line of a worked calculation. `how` says where the number comes from.
// Costs are negative, so each section's plain rows add up to its total row.
export type Row = { label: string; how: string; amount: number; total?: boolean };
export type Section = { title: string; rows: Row[] };

export function flipBreakdown(f: FlipResult, a: Assumptions): Section[] {
  const p = a.flip;
  return [
    {
      title: "What you spend",
      rows: [
        { label: "Purchase price", how: "Asking price", amount: f.purchasePrice },
        { label: "Repairs", how: "Listing estimate", amount: f.repairs },
        { label: "Buying fees", how: `${pct(p.buyClosingPct, 0)} of price`, amount: f.buyClosingCosts },
        {
          label: "Holding costs",
          how: `${pct(p.holdingPctPerMonth, 0)} of price × ${p.holdingMonths} months`,
          amount: f.holdingCosts,
        },
        { label: "Total cost", how: "", amount: f.totalCost, total: true },
      ],
    },
    {
      title: "What you get back",
      rows: [
        { label: "Sale price", how: "Estimated after-repair value", amount: f.arv },
        { label: "Selling fees", how: `${pct(p.sellingPct, 0)} of sale price`, amount: -f.sellingCosts },
        { label: "Total cost", how: "From above", amount: -f.totalCost },
        { label: f.profit >= 0 ? "Profit" : "Loss", how: "", amount: f.profit, total: true },
      ],
    },
  ];
}

export function rentalBreakdown(r: RentalResult, a: Assumptions): Section[] {
  const p = a.rental;
  return [
    {
      title: "Income each year, before the loan",
      rows: [
        { label: "Rent", how: `${usd(r.grossRentAnnual / 12)} × 12 months`, amount: r.grossRentAnnual },
        { label: "Empty months", how: `${pct(p.vacancyPct, 0)} of rent`, amount: -r.vacancyLoss },
        { label: "Property manager", how: `${pct(p.managementPct, 0)} of rent collected`, amount: -r.management },
        { label: "Upkeep", how: `${pct(p.maintenancePct, 0)} of rent`, amount: -r.maintenance },
        { label: "Property tax", how: `${pct(p.propertyTaxPct)} of price`, amount: -r.propertyTax },
        { label: "Insurance", how: "Flat yearly amount", amount: -r.insurance },
        { label: "Net operating income", how: "", amount: r.noi, total: true },
      ],
    },
    {
      title: "Cash flow each year, after the loan",
      rows: [
        { label: "Net operating income", how: "From above", amount: r.noi },
        {
          label: "Loan payments",
          how: `${usd(r.loanAmount)} at ${pct(p.interestRate)} for ${p.loanYears} years`,
          amount: -r.annualDebtService,
        },
        { label: "Cash flow", how: "", amount: r.annualCashFlow, total: true },
      ],
    },
    {
      title: "Your own cash in the deal",
      rows: [
        {
          label: "Down payment",
          how: `${pct(p.downPaymentPct, 0)} of price`,
          amount: r.allInCost - r.repairs - r.loanAmount,
        },
        { label: "Buying fees", how: `${pct(p.buyClosingPct, 0)} of price`, amount: r.buyClosingCosts },
        { label: "Repairs", how: "Listing estimate, paid in cash", amount: r.repairs },
        { label: "Cash invested", how: "", amount: r.cashInvested, total: true },
      ],
    },
  ];
}
