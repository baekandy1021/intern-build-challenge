import { DEFAULT_ASSUMPTIONS, type Assumptions, type FlipAssumptions, type RentalAssumptions } from "./assumptions";

// The assumptions Maya can edit, with limits that keep the math meaningful.
// Values are stored as fractions (0.08) and shown as percentages (8).
type Common = { label: string; unit: "%" | "$" | "months" | "years"; min: number; max: number };
export type Field =
  | (Common & { group: "flip"; key: keyof FlipAssumptions })
  | (Common & { group: "rental"; key: keyof RentalAssumptions });

export const FIELDS: Field[] = [
  { group: "flip", key: "buyClosingPct", label: "Buying fees (of price)", unit: "%", min: 0, max: 0.1 },
  { group: "flip", key: "holdingMonths", label: "Time to fix and sell", unit: "months", min: 0, max: 36 },
  { group: "flip", key: "holdingPctPerMonth", label: "Holding cost (of price, per month)", unit: "%", min: 0, max: 0.05 },
  { group: "flip", key: "sellingPct", label: "Selling fees (of sale price)", unit: "%", min: 0, max: 0.2 },
  { group: "rental", key: "downPaymentPct", label: "Down payment", unit: "%", min: 0.05, max: 1 },
  { group: "rental", key: "interestRate", label: "Loan interest rate", unit: "%", min: 0, max: 0.2 },
  { group: "rental", key: "loanYears", label: "Loan length", unit: "years", min: 5, max: 40 },
  { group: "rental", key: "buyClosingPct", label: "Buying fees (of price)", unit: "%", min: 0, max: 0.1 },
  { group: "rental", key: "vacancyPct", label: "Empty months (of rent)", unit: "%", min: 0, max: 0.5 },
  { group: "rental", key: "managementPct", label: "Property manager (of rent collected)", unit: "%", min: 0, max: 0.3 },
  { group: "rental", key: "maintenancePct", label: "Upkeep (of rent)", unit: "%", min: 0, max: 0.5 },
  { group: "rental", key: "propertyTaxPct", label: "Property tax (of price, per year)", unit: "%", min: 0, max: 0.05 },
  { group: "rental", key: "insuranceAnnual", label: "Insurance (per year)", unit: "$", min: 0, max: 20_000 },
];

export const getField = (a: Assumptions, f: Field): number =>
  f.group === "flip" ? a.flip[f.key] : a.rental[f.key];

export const setField = (a: Assumptions, f: Field, value: number): Assumptions =>
  f.group === "flip"
    ? { ...a, flip: { ...a.flip, [f.key]: value } }
    : { ...a, rental: { ...a.rental, [f.key]: value } };

export const inRange = (f: Field, v: unknown): v is number =>
  typeof v === "number" && Number.isFinite(v) && v >= f.min && v <= f.max;

export const COOKIE = "assumptions";

const id = (f: Field) => `${f.group}.${f.key}`;

// Only values that differ from the defaults are stored.
export function serialize(a: Assumptions): string {
  const changed = FIELDS.filter((f) => getField(a, f) !== getField(DEFAULT_ASSUMPTIONS, f));
  return JSON.stringify(Object.fromEntries(changed.map((f) => [id(f), getField(a, f)])));
}

// The cookie can hold anything, so unknown keys and out-of-range values fall back to defaults.
export function parse(raw: string | undefined): Assumptions {
  let saved: unknown;
  try {
    saved = JSON.parse(raw ?? "");
  } catch {
    return DEFAULT_ASSUMPTIONS;
  }
  if (typeof saved !== "object" || saved === null) return DEFAULT_ASSUMPTIONS;
  const values = saved as Record<string, unknown>;
  return FIELDS.reduce((a, f) => {
    const v = values[id(f)];
    return inRange(f, v) ? setField(a, f, v) : a;
  }, DEFAULT_ASSUMPTIONS);
}
