# How the numbers work

Every number here is a default in [`src/lib/deal/assumptions.ts`](../src/lib/deal/assumptions.ts). Maya can change the cost and loan assumptions in the app. The verdict cutoffs and the 70% rule are fixed. The worked example is listing **P001**: price $156,000, after-repair value (ARV) $254,000, repairs $25,000, rent $2,660/month. The tests in [`src/lib/deal/deal.test.ts`](../src/lib/deal/deal.test.ts) check these exact numbers.

## Flip: buy, fix, sell

| | Assumption | P001 |
|---|---|---|
| Price | | $156,000 |
| + Repairs | | $25,000 |
| + Buying fees | 2% of price | $3,120 |
| + Holding costs (loan interest, tax, insurance, utilities) | 1% of price × 6 months | $9,360 |
| **= Total cost** | | **$193,480** |
| Sale price (ARV) | | $254,000 |
| − Selling fees (agent + closing) | 8% of ARV | −$20,320 |
| **= Money back** | | **$233,680** |
| **Profit** | money back − total cost | **$40,200** |

- **Cushion (margin on ARV)** = profit ÷ ARV = 15.8%. How far the sale price can fall before she loses money. **This is what flips are ranked by.**
- **Return on cost** = profit ÷ total cost = 20.8%.
- **70% rule**: max offer = 70% × ARV − repairs = $152,800. P001 asks $3,200 more.
- **Verdict**: strong at a 15%+ cushion, ok at 8–15%, pass below 8%.

## Rental: buy, fix, rent out

| | Assumption | P001 / year |
|---|---|---|
| Rent | $2,660 × 12 | $31,920 |
| − Empty months | 5% of rent | −$1,596 |
| − Property manager | 8% of rent collected | −$2,426 |
| − Repairs over time | 10% of rent | −$3,192 |
| − Property tax | 1.8% of price | −$2,808 |
| − Insurance | flat | −$1,500 |
| **= Net operating income (NOI)** | | **$20,398** |

- **Cap rate** = NOI ÷ (price + repairs) = $20,398 ÷ $181,000 = 11.3%.
  *Decision:* the textbook definition divides by price only. We include repairs because Maya must pay for them before the house earns any rent.
- **Loan**: 25% down, 7.5% interest, 30 years. Loan $117,000 → $818/month → $9,817/year.
- **Cash flow** = NOI − loan payments = $10,581/year ($882/month).
- **Cash invested** = down payment $39,000 + buying fees $3,120 + repairs $25,000 = $67,120.
- **Cash-on-cash** = cash flow ÷ cash invested = 15.8%. **This is what rentals are ranked by.**
- **Verdict**: strong at 10%+, ok at 5–10%, pass below 5%, and always pass if it loses money each month.

## How wrong the estimate can be

How far the sale price or rent can fall before the deal makes nothing. Shown rounded down.

- **Flip:** profit ÷ (1 − 8% selling fees), since a lower sale also has lower fees. For P001: $40,200 ÷ 0.92 = $43,696, shown as about $43,000.
- **Rental:** monthly cash flow ÷ the share of each rent dollar kept after empty months, management and upkeep.

## What to offer

The highest price that still makes a house "Worth a look". It uses the same formulas, solved for price, and rounds down to $100.

- **Flip:** (ARV − selling fees − 15% cushion − repairs) ÷ 1.08. Each $1 of price costs $1.08 once buying fees and holding costs are added.
  For P001: ($254,000 − $20,320 − $38,100 − $25,000) ÷ 1.08 = $157,944, so **$157,900**.
- **Rental:** the price at which cash-on-cash return is exactly 10%. A lower price also lowers the loan, tax and cash needed, so all three are included.

This is the app's main answer. The 70% rule is shown in the math as a rougher cross-check. It gives a lower price because it leaves more room for costs and profit.

## Stress test

Every listing is re-run with repairs 20% higher. A deal that only works if repairs come in exactly on estimate is a weak deal.

## Missing or bad data

If an estimate the math needs is missing, zero or negative, we don't guess. The listing shows "Can't judge: missing …" and goes to the bottom of the ranking. A $0 repair estimate is allowed.

Separately, listings that *look* wrong get a warning. In Top picks they go in their own group, "Check the numbers first":

- more baths than beds
- 4+ beds with only 1 bath
- under 250 sq ft per bedroom
- ARV 1.8× the price or more (flips only, because rent returns don't use it)
- already Pending, or listed 60+ days (info only)
