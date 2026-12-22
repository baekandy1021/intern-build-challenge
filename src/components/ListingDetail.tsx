"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { setShortlisted } from "@/app/actions";
import { analyzeListing, keyStats, notes, offerText, verdictFor } from "@/lib/deal/analyze";
import type { Assumptions } from "@/lib/deal/assumptions";
import { flipBreakdown, rentalBreakdown, type Section } from "@/lib/deal/breakdown";
import { pct, usd } from "@/lib/deal/format";
import type { Listing, Strategy } from "@/lib/deal/types";
import { StarButton } from "./StarButton";
import { useAssumptions } from "./useAssumptions";
import { useUrlParams } from "./useUrlParams";
import { VerdictPill } from "./VerdictPill";

type Props = { listing: Listing; initialShortlisted: boolean; initialAssumptions: Assumptions };

const scale = (n: number | null, changePct: number) => (n === null ? null : n * (1 + changePct / 100));

export function ListingDetail({ listing: l, initialShortlisted, initialAssumptions }: Props) {
  const { params, setParam, query } = useUrlParams();
  const strategy: Strategy = params.get("strategy") === "rental" ? "rental" : "flip";
  const [assumptions] = useAssumptions(initialAssumptions);
  const [saved, setSaved] = useState(initialShortlisted);
  const [error, setError] = useState(false);
  const [, startTransition] = useTransition();
  // "What if" changes, in percent, relative to the listing's own estimates.
  const [repairs, setRepairs] = useState(0);
  const [arv, setArv] = useState(0);
  const [rent, setRent] = useState(0);

  const base = analyzeListing(l, assumptions);
  const adjusted = analyzeListing(
    {
      ...l,
      repair_estimate: scale(l.repair_estimate, repairs),
      arv_estimate: scale(l.arv_estimate, arv),
      rent_estimate_monthly: scale(l.rent_estimate_monthly, rent),
    },
    assumptions,
  );

  const flip = strategy === "flip";
  const changed = repairs !== 0 || (flip ? arv !== 0 : rent !== 0);
  const verdict = verdictFor(base, strategy);
  const newVerdict = verdictFor(adjusted, strategy);
  const offer = offerText(base, strategy);
  const newOffer = offerText(adjusted, strategy);
  const target = flip
    ? `keeps a ${pct(assumptions.flip.strongMargin, 0)} cushion`
    : `earns ${pct(assumptions.rental.strongCashOnCash, 0)} a year on your own cash`;

  const sections: Section[] = flip
    ? adjusted.flip.ok ? flipBreakdown(adjusted.flip, assumptions) : []
    : adjusted.rental.ok ? rentalBreakdown(adjusted.rental, assumptions) : [];

  function toggle() {
    const on = !saved;
    setSaved(on);
    setError(false);
    startTransition(async () => {
      // A dropped connection rejects; a database error comes back as ok: false.
      const res = await setShortlisted(l.id, on).catch(() => ({ ok: false }));
      if (!res.ok) {
        setSaved(!on);
        setError(true);
      }
    });
  }

  const facts = [
    l.beds != null && `${l.beds} bd`,
    l.baths != null && `${l.baths} ba`,
    l.sqft != null && `${l.sqft.toLocaleString("en-US")} sq ft`,
    l.year_built != null && `built ${l.year_built}`,
    l.property_type,
  ].filter(Boolean);

  return (
    <main className="mx-auto max-w-2xl px-4 py-4 pb-12">
      <Link href={`/${query}`} className="inline-block py-2 text-sm font-medium text-accent">
        ← Back to deals
      </Link>

      <div className="mt-1 flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">{l.address}</h1>
          <p className="text-sm text-muted">{l.city}, {l.state} {l.zip}</p>
          <p className="text-sm text-muted">{facts.join(" · ")}</p>
          {l.list_price !== null && <p className="mt-1 font-medium">{usd(l.list_price)} asking</p>}
        </div>
        <StarButton address={l.address} on={saved} onToggle={toggle} />
      </div>
      {error && (
        <p role="alert" className="mt-2 rounded-lg bg-warn-bg px-3 py-2 text-sm text-warn">
          Couldn&apos;t save that change. Please try again.
        </p>
      )}

      <div role="group" aria-label="Strategy" className="mt-4 grid grid-cols-2 gap-2">
        {(["flip", "rental"] as const).map((s) => {
          const v = verdictFor(base, s);
          return (
            <button
              key={s}
              aria-pressed={strategy === s}
              onClick={() => setParam("strategy", s === "rental" ? s : null)}
              className={`flex flex-wrap items-center justify-between gap-1 rounded-xl border bg-surface px-3 py-3 text-sm font-medium ${
                strategy === s ? "border-text" : "border-border text-muted"
              }`}
            >
              {s === "flip" ? "Flip" : "Rent"}
              {v && <VerdictPill verdict={v} />}
            </button>
          );
        })}
      </div>

      <section className="mt-3 rounded-xl border border-border bg-surface p-4">
        <div className="flex flex-wrap gap-x-8 gap-y-2">
          {keyStats(base, strategy).map((s) => (
            <div key={s.label}>
              <div className="text-xs text-muted">{s.label}</div>
              <div className="text-2xl font-semibold tabular-nums">{s.value}</div>
            </div>
          ))}
        </div>
        {offer && (
          <div className="mt-3 border-t border-border pt-3">
            <h2 className="text-xs text-muted">What to offer</h2>
            <p className="font-medium">{offer}</p>
            {base.offer[strategy] !== 0 && (
              <p className="text-xs text-muted">The highest price that still {target}. Check the estimates before you offer.</p>
            )}
          </div>
        )}
        <ul className="mt-3 space-y-0.5 text-sm text-muted">
          {notes(base, strategy).map((n) => <li key={n}>{n}</li>)}
        </ul>
        {base.flags.map((f) => (
          <p
            key={f.message}
            className={`mt-2 text-sm ${f.level === "warning" ? "rounded-lg bg-warn-bg px-3 py-2 text-warn" : "text-muted"}`}
          >
            {f.message}
          </p>
        ))}
      </section>

      {verdict && (
        <section className="mt-3 rounded-xl border border-border bg-surface p-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">What if the estimates are wrong?</h2>
            {changed && (
              <button
                onClick={() => { setRepairs(0); setArv(0); setRent(0); }}
                className="px-2 py-1 text-sm font-medium text-accent"
              >
                Reset
              </button>
            )}
          </div>
          <Slider label="Repairs" value={repairs} min={-20} max={100} onChange={setRepairs} dollars={scale(l.repair_estimate, repairs)} />
          {flip ? (
            <Slider label="Sale price" value={arv} min={-30} max={10} onChange={setArv} dollars={scale(l.arv_estimate, arv)} />
          ) : (
            <Slider label="Monthly rent" value={rent} min={-30} max={10} onChange={setRent} dollars={scale(l.rent_estimate_monthly, rent)} />
          )}
          {changed && newVerdict && (
            <div aria-live="polite" className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border pt-3 text-sm">
              <VerdictPill verdict={newVerdict} />
              {keyStats(adjusted, strategy).map((s) => (
                <span key={s.label}>{s.label} <strong className="tabular-nums">{s.value}</strong></span>
              ))}
              {newOffer && <p className="w-full font-medium">{newOffer}</p>}
            </div>
          )}
        </section>
      )}

      {sections.length > 0 && (
        <section className="mt-3 rounded-xl border border-border bg-surface p-4">
          <h2 className="font-semibold">The math{changed && " with your changes"}</h2>
          {sections.map((s) => (
            <div key={s.title} className="mt-4">
              <h3 className="text-sm font-medium text-muted">{s.title}</h3>
              <dl className="mt-1 text-sm">
                {s.rows.map((r) => (
                  <div
                    key={r.label}
                    className={`flex justify-between gap-4 py-1.5 ${r.total ? "border-t border-border font-semibold" : ""}`}
                  >
                    <dt>
                      {r.label}
                      {r.how && <span className="block text-xs text-muted">{r.how}</span>}
                    </dt>
                    <dd className="tabular-nums">{usd(r.amount)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
          <ul className="mt-4 space-y-1 border-t border-border pt-3 text-sm">
            {flip && adjusted.flip.ok && (
              <>
                <li>Cushion = {usd(adjusted.flip.profit)} ÷ {usd(adjusted.flip.arv)} sale price = <strong>{pct(adjusted.flip.marginOnArv)}</strong></li>
                <li>Return on cost = {usd(adjusted.flip.profit)} ÷ {usd(adjusted.flip.totalCost)} = <strong>{pct(adjusted.flip.returnOnCost)}</strong></li>
                <li>70% rule of thumb = 70% of {usd(adjusted.flip.arv)} − {usd(adjusted.flip.repairs)} repairs = <strong>{usd(adjusted.flip.maxOffer70)}</strong>. A rougher guide than the offer above.</li>
              </>
            )}
            {!flip && adjusted.rental.ok && (
              <>
                <li>Cash-on-cash = {usd(adjusted.rental.annualCashFlow)} ÷ {usd(adjusted.rental.cashInvested)} = <strong>{pct(adjusted.rental.cashOnCash)}</strong></li>
                <li>Cap rate = {usd(adjusted.rental.noi)} ÷ {usd(adjusted.rental.allInCost)} (price + repairs) = <strong>{pct(adjusted.rental.capRate)}</strong></li>
              </>
            )}
          </ul>
        </section>
      )}

      <p className="mt-4 text-xs text-muted">
        After-repair value, repairs and rent are estimates from {l.source ?? "the listing"}, not facts. Not financial advice.
      </p>
    </main>
  );
}

function Slider(p: {
  label: string;
  value: number;
  min: number;
  max: number;
  dollars: number | null;
  onChange: (n: number) => void;
}) {
  return (
    <label className="mt-3 block text-sm">
      <span className="flex justify-between">
        <span>{p.label}</span>
        <span className="tabular-nums text-muted">
          {p.value > 0 && "+"}{p.value}%{p.dollars !== null && ` · ${usd(p.dollars)}`}
        </span>
      </span>
      <input
        type="range"
        min={p.min}
        max={p.max}
        step={5}
        value={p.value}
        onChange={(e) => p.onChange(Number(e.target.value))}
        className="mt-1 h-8 w-full accent-accent"
      />
    </label>
  );
}
