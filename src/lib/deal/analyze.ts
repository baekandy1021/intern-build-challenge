import type { Assumptions } from "./assumptions";
import { analyzeFlip } from "./flip";
import { usd, pct } from "./format";
import { maxOffer } from "./offer";
import { analyzeRental } from "./rental";
import type { Flag, FlipResult, Incomplete, Listing, RentalResult, Strategy, Verdict } from "./types";
import { dataFlags } from "./validate";

// The stress test every listing gets: do the numbers survive repairs running 20% over?
export const STRESS_OVERRUN = 0.2;

export type ListingAnalysis = {
  listing: Listing;
  flip: FlipResult | Incomplete;
  rental: RentalResult | Incomplete;
  flipStressed: FlipResult | Incomplete;
  rentalStressed: RentalResult | Incomplete;
  offer: Record<Strategy, number | null>; // highest price that is still "strong"
  flags: Flag[];
};

export function analyzeListing(l: Listing, a: Assumptions): ListingAnalysis {
  const stressed = { ...a, repairOverrun: STRESS_OVERRUN };
  return {
    listing: l,
    flip: analyzeFlip(l, a),
    rental: analyzeRental(l, a),
    flipStressed: analyzeFlip(l, stressed),
    rentalStressed: analyzeRental(l, stressed),
    offer: { flip: maxOffer(l, "flip", a), rental: maxOffer(l, "rental", a) },
    flags: dataFlags(l),
  };
}

// The two numbers that decide each strategy, for the top of a card.
export type KeyStat = { label: string; value: string; sentence: string };

export function keyStats(x: ListingAnalysis, strategy: Strategy): KeyStat[] {
  if (strategy === "flip") {
    const f = x.flip;
    if (!f.ok) return [];
    return [
      f.profit >= 0
        ? { label: "Profit", value: usd(f.profit), sentence: `${usd(f.profit)} profit after all costs` }
        : { label: "Loss", value: usd(-f.profit), sentence: `Loses ${usd(-f.profit)} after all costs` },
      {
        label: "Cushion",
        value: pct(f.marginOnArv),
        sentence: `${pct(f.marginOnArv)} cushion if it sells for less than expected`,
      },
    ];
  }
  const r = x.rental;
  if (!r.ok) return [];
  const monthly = r.annualCashFlow / 12;
  return [
    monthly >= 0
      ? { label: "Cash flow", value: `${usd(monthly)}/mo`, sentence: `${usd(monthly)}/month cash flow after the loan payment` }
      : { label: "Loses", value: `${usd(-monthly)}/mo`, sentence: `Loses ${usd(-monthly)}/month after the loan payment` },
    {
      label: "Cash-on-cash",
      value: pct(r.cashOnCash),
      sentence: `${pct(r.cashOnCash)} yearly return on your own cash (cash-on-cash)`,
    },
  ];
}

// The flags that matter for this strategy.
export const flagsFor = (x: ListingAnalysis, strategy: Strategy): Flag[] =>
  x.flags.filter((f) => !f.only || f.only === strategy);

export const warningsFor = (x: ListingAnalysis, strategy: Strategy): Flag[] =>
  flagsFor(x, strategy).filter((f) => f.level === "warning");

// What to do about the asking price. null when the house can't be judged.
export function offerText(x: ListingAnalysis, strategy: Strategy): string | null {
  const offer = x.offer[strategy];
  const asking = x.listing.list_price;
  if (offer === null || !verdictFor(x, strategy) || asking === null) return null;
  if (offer === 0) return "Not worth a look at any price";
  if (offer >= asking) return `Worth a look up to ${usd(offer)} (asking leaves ${usd(offer - asking)} of room)`;
  // A tiny gap would round to a confusing "0% below asking".
  const off = 1 - offer / asking;
  return `Worth a look at ${usd(offer)} or less (${off < 0.01 ? "just" : pct(off, 0)} below asking)`;
}

// Supporting notes below the key stats, such as the stress test.
export function notes(x: ListingAnalysis, strategy: Strategy): string[] {
  if (strategy === "flip") {
    const { flip: f, flipStressed: s } = x;
    if (!f.ok) return [`Can't judge: missing ${f.missing.join(", ")}`];
    const out: string[] = [];
    if (s.ok) {
      out.push(
        s.profit >= 0
          ? `Still makes ${usd(s.profit)} if repairs cost 20% more`
          : `Loses money if repairs cost 20% more`,
      );
    }
    return out;
  }
  const { rental: r, rentalStressed: s } = x;
  if (!r.ok) return [`Can't judge: missing ${r.missing.join(", ")}`];
  const out = [`${pct(r.capRate)} cap rate on price + repairs`];
  if (s.ok && s.cashOnCash < r.cashOnCash) {
    out.push(`${pct(s.cashOnCash)} cash-on-cash if repairs cost 20% more`);
  }
  return out;
}

// All plain-English reasons behind a verdict, most important first.
export function reasons(x: ListingAnalysis, strategy: Strategy): string[] {
  const offer = offerText(x, strategy);
  return [...keyStats(x, strategy).map((k) => k.sentence), ...(offer ? [offer] : []), ...notes(x, strategy)];
}

export function verdictFor(x: ListingAnalysis, strategy: Strategy): Verdict | null {
  const res = strategy === "flip" ? x.flip : x.rental;
  return res.ok ? res.verdict : null;
}

// The number each strategy ranks by: the flipper's cushion, the landlord's cash return.
export function rankMetric(x: ListingAnalysis, strategy: Strategy): number | null {
  if (strategy === "flip") return x.flip.ok ? x.flip.marginOnArv : null;
  return x.rental.ok ? x.rental.cashOnCash : null;
}

const TIER: Record<Verdict, number> = { strong: 0, ok: 1, pass: 2 };

// Best first: by verdict, then by the strategy's metric. Listings we can't judge go last.
export function rankListings(xs: ListingAnalysis[], strategy: Strategy): ListingAnalysis[] {
  const key = (x: ListingAnalysis) => {
    const v = verdictFor(x, strategy);
    return { tier: v ? TIER[v] : 3, metric: rankMetric(x, strategy) ?? -Infinity };
  };
  return [...xs].sort((a, b) => {
    const ka = key(a);
    const kb = key(b);
    return ka.tier - kb.tier || kb.metric - ka.metric || a.listing.id.localeCompare(b.listing.id);
  });
}
