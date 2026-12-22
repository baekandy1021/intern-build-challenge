"use client";

import { useMemo, useState, useTransition } from "react";
import { setShortlisted } from "@/app/actions";
import { analyzeListing, rankListings, verdictFor, warningsFor } from "@/lib/deal/analyze";
import type { Assumptions } from "@/lib/deal/assumptions";
import { groupPicks, type Group } from "@/lib/deal/groups";
import { shadeFor } from "@/lib/deal/shade";
import type { Listing, Strategy, Verdict } from "@/lib/deal/types";
import { standouts } from "@/lib/deal/why";
import { AssumptionsPanel } from "./AssumptionsPanel";
import { CompareTable } from "./CompareTable";
import { DealCard } from "./DealCard";
import { PickReasons } from "./PickReasons";
import { useAssumptions } from "./useAssumptions";
import { useUrlParams } from "./useUrlParams";

type View = "top" | "shortlist" | "all";

type Props = {
  listings: Listing[];
  initialShortlist: string[];
  initialAssumptions: Assumptions;
};

const SELECT = "min-w-0 border border-border bg-surface px-3 py-2.5 text-base sm:text-sm";
const PLANS: { id: Strategy; name: string; detail: string }[] = [
  { id: "flip", name: "Flip", detail: "Fix it and sell it" },
  { id: "rental", name: "Rent", detail: "Fix it and rent it out" },
];
const PRICE_CAPS = [100_000, 150_000, 200_000, 250_000, 300_000, 400_000];

export function DealBoard({ listings, initialShortlist, initialAssumptions }: Props) {
  const { params, setParam, query } = useUrlParams();
  const strategy: Strategy = params.get("strategy") === "rental" ? "rental" : "flip";
  const v = params.get("view");
  const view: View = v === "shortlist" || v === "all" ? v : "top";
  const city = params.get("city") ?? "";
  const maxPrice = Number(params.get("max")) || 0;
  const hidePending = params.has("available");
  const hideWarnings = params.has("clean");

  const [assumptions, saveAssumptions] = useAssumptions(initialAssumptions);
  const [shortlist, setShortlist] = useState(() => new Set(initialShortlist));
  const [error, setError] = useState<string | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const [, startTransition] = useTransition();

  const analyses = useMemo(
    () => listings.map((l) => analyzeListing(l, assumptions)),
    [listings, assumptions],
  );
  const ranked = useMemo(() => rankListings(analyses, strategy), [analyses, strategy]);

  const bestAt = useMemo(() => standouts(analyses, strategy), [analyses, strategy]);

  const cities = useMemo(() => [...new Set(listings.map((l) => l.city))].sort(), [listings]);

  // Filters narrow the browsing tabs. The shortlist always shows everything saved.
  const pool = useMemo(
    () =>
      ranked.filter(
        (x) =>
          (!city || x.listing.city === city) &&
          (!maxPrice || (x.listing.list_price !== null && x.listing.list_price <= maxPrice)) &&
          !(hidePending && x.listing.status === "Pending") &&
          !(hideWarnings && warningsFor(x, strategy).length > 0),
      ),
    [ranked, strategy, city, maxPrice, hidePending, hideWarnings],
  );

  const counts = useMemo(() => {
    const c: Record<Verdict | "unknown", number> = { strong: 0, ok: 0, pass: 0, unknown: 0 };
    for (const x of pool) c[verdictFor(x, strategy) ?? "unknown"]++;
    return c;
  }, [pool, strategy]);

  const saved = ranked.filter((x) => shortlist.has(x.listing.id));
  const groups: Group[] =
    view === "top" ? groupPicks(pool, strategy) : [{ title: "", houses: view === "shortlist" ? saved : pool }];
  const empty = groups.every((g) => g.houses.length === 0);
  const filtersOn = [city, maxPrice, hidePending, hideWarnings].filter(Boolean).length;

  // A new plan, list or filter means new results, so start again from the top.
  function change(key: string, value: string | null) {
    setParam(key, value);
    window.scrollTo({ top: 0 });
  }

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
    { id: "top", label: `Top (${counts.strong + counts.ok})` },
    { id: "shortlist", label: `Shortlist (${saved.length})` },
    { id: "all", label: `All (${pool.length})` },
  ];

  return (
    <div className="min-h-screen">
      <h1 className="mx-auto max-w-5xl px-4 pt-4 text-2xl font-extrabold tracking-tight">Deal Triage</h1>

      {/* Stays in view while scrolling, so it's kept short. */}
      <header className="sticky top-0 z-20 bg-bg">
        <div className="mx-auto max-w-5xl px-4 pt-2">
          <div role="group" aria-label="Your plan" className="grid grid-cols-2">
            {PLANS.map((p) => (
              <button
                key={p.id}
                aria-pressed={strategy === p.id}
                onClick={() => change("strategy", p.id === "rental" ? p.id : null)}
                className={`border-2 border-text px-3 py-1.5 text-left leading-tight first:border-r-0 ${
                  strategy === p.id ? "bg-text text-bg" : "bg-surface"
                }`}
              >
                <span className="block text-lg leading-tight font-extrabold">{p.name}</span>
                <span className="text-sm">{p.detail}</span>
              </button>
            ))}
          </div>
          <div className="flex items-center justify-between gap-3 border-b border-border text-sm">
            <nav aria-label="Lists" className="flex gap-4">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  onClick={() => change("view", t.id === "top" ? null : t.id)}
                  aria-current={view === t.id ? "page" : undefined}
                  className={`-mb-px min-h-11 border-b-2 whitespace-nowrap ${
                    view === t.id ? "border-text font-bold" : "border-transparent text-muted hover:text-text"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </nav>
            {view !== "shortlist" && (
              <button
                aria-expanded={filterOpen}
                aria-controls="filters"
                onClick={() => setFilterOpen(!filterOpen)}
                className="min-h-11 font-bold whitespace-nowrap text-accent"
              >
                {filterOpen ? "Close" : filtersOn > 0 ? `Filter (${filtersOn})` : "Filter"}
              </button>
            )}
          </div>
          {filterOpen && view !== "shortlist" && (
            <div id="filters" className="grid grid-cols-2 gap-2 border-b border-border py-3">
            <select
              aria-label="City"
              value={city}
              onChange={(e) => change("city", e.target.value)}
              className={SELECT}
            >
              <option value="">All cities</option>
              {cities.map((c) => <option key={c}>{c}</option>)}
            </select>
            <select
              aria-label="Highest price"
              value={maxPrice || ""}
              onChange={(e) => change("max", e.target.value)}
              className={SELECT}
            >
              <option value="">Any price</option>
              {PRICE_CAPS.map((p) => <option key={p} value={p}>Up to ${p / 1000}k</option>)}
            </select>
            {[
              { key: "available", label: "Hide under contract", on: hidePending },
              { key: "clean", label: "Hide warnings", on: hideWarnings },
            ].map((f) => (
              <label key={f.key} className="flex min-h-11 cursor-pointer items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={f.on}
                  onChange={(e) => change(f.key, e.target.checked ? "1" : null)}
                  className="h-5 w-5 shrink-0 accent-accent"
                />
                {f.label}
              </label>
            ))}
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-4">
        {error && (
          <p role="alert" className="mb-3 bg-warn-bg px-3 py-2 text-sm text-warn">
            {error}
          </p>
        )}

        {view === "shortlist" ? (
          saved.length > 0 && (
            <>
              <PickReasons houses={saved} strategy={strategy} assumptions={assumptions} bestAt={bestAt} />
              {saved.length >= 2 && (
                <CompareTable houses={saved} strategy={strategy} assumptions={assumptions} query={query} />
              )}
            </>
          )
        ) : (
          <>
          <div aria-hidden className="flex h-10">
            {pool.map((x) => (
              <i key={x.listing.id} className="flex-1" style={{ background: shadeFor(x, strategy, assumptions).background }} />
            ))}
          </div>
          <p className="mt-2 mb-3 text-sm">
            <b>{counts.strong}</b> worth a look, <b>{counts.ok}</b> maybe, <b>{counts.pass}</b> skip
            {counts.unknown > 0 && <>, <b>{counts.unknown}</b> missing data</>}
          </p>
          </>
        )}

        <div className="mb-5">
          <AssumptionsPanel assumptions={assumptions} strategy={strategy} onChange={saveAssumptions} />
        </div>

        {empty ? (
          <p className="py-12 text-center text-sm text-muted">
            {view === "shortlist"
              ? "Nothing saved yet. Tap Save on a house to add it to your shortlist."
              : "No houses match. Remove a filter, or look in All."}
          </p>
        ) : (
          groups.map((g) => (
            <section key={g.title} className="mb-8">
              {g.title && <h2 className="mb-3 text-xl font-extrabold">{g.title} ({g.houses.length})</h2>}
              <ol className="grid items-start gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {g.houses.map((x) => (
                  <li key={x.listing.id}>
                    <DealCard
                      analysis={x}
                      strategy={strategy}
                      assumptions={assumptions}
                      query={query}
                      tag={bestAt.get(x.listing.id)?.slice(0, 2).join(", ")}
                      shortlisted={shortlist.has(x.listing.id)}
                      onToggleShortlist={() => toggleShortlist(x.listing.id)}
                    />
                  </li>
                ))}
              </ol>
            </section>
          ))
        )}

        <footer className="mt-8 pb-8 text-xs leading-relaxed text-muted">
          Ranked by {strategy === "flip" ? "cushion (profit ÷ sale price)" : "cash-on-cash return"}.
          Price, after-repair value, repairs and rent are the listing&apos;s estimates, not facts. Not financial advice.
        </footer>
      </main>
    </div>
  );
}
