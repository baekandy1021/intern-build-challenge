"use client";

import { useMemo, useState, useTransition } from "react";
import { setShortlisted } from "@/app/actions";
import { analyzeListing, rankListings, verdictFor } from "@/lib/deal/analyze";
import type { Assumptions } from "@/lib/deal/assumptions";
import type { Listing, Strategy, Verdict } from "@/lib/deal/types";
import { AssumptionsPanel } from "./AssumptionsPanel";
import { CompareTable } from "./CompareTable";
import { DealCard } from "./DealCard";
import { useAssumptions } from "./useAssumptions";
import { useUrlParams } from "./useUrlParams";

type View = "top" | "shortlist" | "all";

type Props = {
  listings: Listing[];
  initialShortlist: string[];
  initialAssumptions: Assumptions;
};

const SELECT = "min-w-0 rounded-lg border border-border bg-surface px-3 py-2.5 text-base sm:text-sm";
const PRICE_CAPS = [100_000, 150_000, 200_000, 250_000, 300_000, 400_000];

export function DealBoard({ listings, initialShortlist, initialAssumptions }: Props) {
  const { params, setParam, query } = useUrlParams();
  const strategy: Strategy = params.get("strategy") === "rental" ? "rental" : "flip";
  const v = params.get("view");
  const view: View = v === "shortlist" || v === "all" ? v : "top";
  const city = params.get("city") ?? "";
  const maxPrice = Number(params.get("max")) || 0;

  const [assumptions, saveAssumptions] = useAssumptions(initialAssumptions);
  const [shortlist, setShortlist] = useState(() => new Set(initialShortlist));
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const analyses = useMemo(
    () => listings.map((l) => analyzeListing(l, assumptions)),
    [listings, assumptions],
  );
  const ranked = useMemo(() => rankListings(analyses, strategy), [analyses, strategy]);

  const cities = useMemo(() => [...new Set(listings.map((l) => l.city))].sort(), [listings]);

  // City and price narrow the browsing tabs. The shortlist always shows everything saved.
  const pool = useMemo(
    () =>
      ranked.filter(
        ({ listing: l }) =>
          (!city || l.city === city) && (!maxPrice || (l.list_price !== null && l.list_price <= maxPrice)),
      ),
    [ranked, city, maxPrice],
  );

  const counts = useMemo(() => {
    const c: Record<Verdict | "unknown", number> = { strong: 0, ok: 0, pass: 0, unknown: 0 };
    for (const x of pool) c[verdictFor(x, strategy) ?? "unknown"]++;
    return c;
  }, [pool, strategy]);

  const saved = ranked.filter((x) => shortlist.has(x.listing.id));
  const visible = view === "shortlist" ? saved : pool.filter((x) => {
    if (view === "top") return verdictFor(x, strategy) !== "pass" && verdictFor(x, strategy) !== null;
    return true;
  });

  function toggleShortlist(id: string) {
    const on = !shortlist.has(id);
    const update = (add: boolean) =>
      setShortlist((prev) => {
        const next = new Set(prev);
        if (add) next.add(id);
        else next.delete(id);
        return next;
      });

    update(on); // show it right away, undo if the save fails
    setError(null);
    startTransition(async () => {
      const res = await setShortlisted(id, on).catch(() => ({ ok: false }));
      if (!res.ok) {
        update(!on);
        setError("Couldn't save that change. Check your connection and try again.");
      }
    });
  }

  const tabs: { id: View; label: string }[] = [
    { id: "top", label: `Top picks (${counts.strong + counts.ok})` },
    { id: "shortlist", label: `Shortlist (${saved.length})` },
    { id: "all", label: `All (${pool.length})` },
  ];

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 border-b border-border bg-bg/95 backdrop-blur">
        <div className="mx-auto max-w-3xl px-4 pt-4 pb-3">
          <div className="flex items-center justify-between gap-3">
            <h1 className="text-lg font-semibold tracking-tight">Deal Triage</h1>
            <div role="group" aria-label="Strategy" className="flex rounded-lg border border-border bg-surface p-0.5 text-sm">
              {(["flip", "rental"] as const).map((s) => (
                <button
                  key={s}
                  aria-pressed={strategy === s}
                  onClick={() => setParam("strategy", s === "rental" ? s : null)}
                  className={`rounded-md px-3 py-1.5 font-medium transition-colors ${
                    strategy === s ? "bg-text text-bg" : "text-muted hover:text-text"
                  }`}
                >
                  {s === "flip" ? "Flip" : "Rent"}
                </button>
              ))}
            </div>
          </div>

          <p className="mt-2 text-sm text-muted">
            For {strategy === "flip" ? "flipping" : "renting out"}:{" "}
            <span className="font-medium text-good">{counts.strong} worth a look</span>,{" "}
            <span className="font-medium text-maybe">{counts.ok} maybe</span>, {counts.pass} skip
            {counts.unknown > 0 && `, ${counts.unknown} missing data`}.
          </p>

          <nav aria-label="Filter" className="-mx-1 mt-3 flex gap-1 overflow-x-auto text-sm">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setParam("view", t.id === "top" ? null : t.id)}
                aria-current={view === t.id ? "page" : undefined}
                className={`shrink-0 rounded-full px-3 py-1.5 font-medium transition-colors ${
                  view === t.id ? "bg-accent text-bg" : "text-muted hover:bg-surface hover:text-text"
                }`}
              >
                {t.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-4">
        {error && (
          <p role="alert" className="mb-3 rounded-lg bg-warn-bg px-3 py-2 text-sm text-warn">
            {error}
          </p>
        )}

        {view === "shortlist" ? (
          saved.length >= 2 && <CompareTable houses={saved} strategy={strategy} query={query} />
        ) : (
          <div className="mb-3 grid grid-cols-2 gap-2">
            <select
              aria-label="City"
              value={city}
              onChange={(e) => setParam("city", e.target.value)}
              className={SELECT}
            >
              <option value="">All cities</option>
              {cities.map((c) => <option key={c}>{c}</option>)}
            </select>
            <select
              aria-label="Highest price"
              value={maxPrice || ""}
              onChange={(e) => setParam("max", e.target.value)}
              className={SELECT}
            >
              <option value="">Any price</option>
              {PRICE_CAPS.map((p) => <option key={p} value={p}>Up to ${p / 1000}k</option>)}
            </select>
          </div>
        )}

        <AssumptionsPanel assumptions={assumptions} strategy={strategy} onChange={saveAssumptions} />

        {visible.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted">
            {view === "shortlist"
              ? "Nothing saved yet. Tap the star on a house to add it to your shortlist."
              : "No houses match. Try another city or price, or look in All."}
          </p>
        ) : (
          <ol className="flex flex-col gap-3">
            {visible.map((x) => (
              <li key={x.listing.id}>
                <DealCard
                  analysis={x}
                  strategy={strategy}
                  query={query}
                  rank={ranked.indexOf(x) + 1}
                  shortlisted={shortlist.has(x.listing.id)}
                  onToggleShortlist={() => toggleShortlist(x.listing.id)}
                />
              </li>
            ))}
          </ol>
        )}

        <footer className="mt-8 pb-8 text-xs leading-relaxed text-muted">
          Ranked by {strategy === "flip" ? "cushion (profit ÷ sale price)" : "cash-on-cash return"}.
          Price, after-repair value, repairs and rent are the listing&apos;s estimates, not facts. Not financial advice.
        </footer>
      </main>
    </div>
  );
}
