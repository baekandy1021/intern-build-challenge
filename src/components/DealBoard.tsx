"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { setShortlisted } from "@/app/actions";
import { analyzeListing, rankListings, verdictFor } from "@/lib/deal/analyze";
import { DEFAULT_ASSUMPTIONS } from "@/lib/deal/assumptions";
import type { Listing, Strategy, Verdict } from "@/lib/deal/types";
import { DealCard } from "./DealCard";

export type View = "top" | "shortlist" | "all";

type Props = {
  listings: Listing[];
  initialShortlist: string[];
  initialStrategy: Strategy;
  initialView: View;
};

export function DealBoard({ listings, initialShortlist, initialStrategy, initialView }: Props) {
  const [strategy, setStrategy] = useState<Strategy>(initialStrategy);
  const [view, setView] = useState<View>(initialView);
  const [shortlist, setShortlist] = useState(() => new Set(initialShortlist));
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  // Keep strategy and view in the URL so a refresh or a shared link shows the same thing.
  useEffect(() => {
    const params = new URLSearchParams();
    if (strategy !== "flip") params.set("strategy", strategy);
    if (view !== "top") params.set("view", view);
    const qs = params.toString();
    window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
  }, [strategy, view]);

  const analyses = useMemo(
    () => listings.map((l) => analyzeListing(l, DEFAULT_ASSUMPTIONS)),
    [listings],
  );
  const ranked = useMemo(() => rankListings(analyses, strategy), [analyses, strategy]);

  const counts = useMemo(() => {
    const c: Record<Verdict | "unknown", number> = { strong: 0, ok: 0, pass: 0, unknown: 0 };
    for (const x of ranked) c[verdictFor(x, strategy) ?? "unknown"]++;
    return c;
  }, [ranked, strategy]);

  const visible = ranked.filter((x) => {
    if (view === "shortlist") return shortlist.has(x.listing.id);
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
    { id: "shortlist", label: `Shortlist (${shortlist.size})` },
    { id: "all", label: `All ${ranked.length}` },
  ];

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 border-b border-border bg-bg/95 backdrop-blur">
        <div className="mx-auto max-w-3xl px-4 pt-4 pb-3">
          <div className="flex items-center justify-between gap-3">
            <h1 className="text-lg font-semibold tracking-tight">Deal Triage</h1>
            <div role="radiogroup" aria-label="Strategy" className="flex rounded-lg border border-border bg-surface p-0.5 text-sm">
              {(["flip", "rental"] as const).map((s) => (
                <button
                  key={s}
                  role="radio"
                  aria-checked={strategy === s}
                  onClick={() => setStrategy(s)}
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
                onClick={() => setView(t.id)}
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

        {visible.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted">
            {view === "shortlist"
              ? "Nothing saved yet. Tap the star on a house to add it to your shortlist."
              : "No houses match."}
          </p>
        ) : (
          <ol className="flex flex-col gap-3">
            {visible.map((x) => (
              <li key={x.listing.id}>
                <DealCard
                  analysis={x}
                  strategy={strategy}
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
          Assumes {strategy === "flip"
            ? "2% buying fees, 1%/month holding costs for 6 months, 8% selling fees"
            : "5% vacancy, 8% management, 10% maintenance, 1.8% tax, $1,500 insurance, 25% down at 7.5% for 30 years"}
          . Price, after-repair value, repairs and rent are the listing&apos;s estimates, not facts.
        </footer>
      </main>
    </div>
  );
}
