import Link from "next/link";
import { keyStats, notes, offerText, verdictFor, type ListingAnalysis } from "@/lib/deal/analyze";
import { usd } from "@/lib/deal/format";
import type { Strategy } from "@/lib/deal/types";
import { StarButton } from "./StarButton";
import { VerdictPill } from "./VerdictPill";

type Props = {
  analysis: ListingAnalysis;
  strategy: Strategy;
  query: string; // keeps strategy and filters when opening a house
  rank: number;
  shortlisted: boolean;
  onToggleShortlist: () => void;
};

export function DealCard({ analysis: x, strategy, query, rank, shortlisted, onToggleShortlist }: Props) {
  const l = x.listing;
  const verdict = verdictFor(x, strategy);
  const stats = keyStats(x, strategy);
  const offer = offerText(x, strategy);
  const warnings = x.flags.filter((f) => f.level === "warning");
  const info = x.flags.filter((f) => f.level === "info");

  const facts = [
    l.beds != null && `${l.beds} bd`,
    l.baths != null && `${l.baths} ba`,
    l.sqft != null && `${l.sqft.toLocaleString("en-US")} sq ft`,
    l.list_price != null && usd(l.list_price),
  ].filter(Boolean);

  return (
    <article className="rounded-xl border border-border bg-surface p-4">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 w-7 shrink-0 text-sm font-semibold text-muted tabular-nums">#{rank}</span>
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-semibold">
            <Link href={`/listing/${l.id}${query}`} className="hover:underline">
              {l.address}
            </Link>
          </h2>
          <p className="text-sm text-muted">
            {l.city}, {l.state} · {facts.join(" · ")}
          </p>
        </div>
        <StarButton address={l.address} on={shortlisted} onToggle={onToggleShortlist} />
      </div>

      <div className="mt-3 flex flex-wrap items-end gap-x-6 gap-y-2 pl-10">
        {verdict && (
          <VerdictPill verdict={verdict} />
        )}
        {stats.map((s) => (
          <div key={s.label}>
            <div className="text-xs text-muted">{s.label}</div>
            <div className="text-lg font-semibold tabular-nums">{s.value}</div>
          </div>
        ))}
      </div>

      {offer && <p className="mt-2 pl-10 text-sm font-medium">{offer}</p>}
      <ul className="mt-1 space-y-0.5 pl-10 text-sm text-muted">
        {notes(x, strategy).map((n) => (
          <li key={n}>{n}</li>
        ))}
      </ul>

      {warnings.length > 0 && (
        <ul className="mt-3 ml-10 space-y-1 rounded-lg bg-warn-bg px-3 py-2 text-sm text-warn">
          {warnings.map((f) => (
            <li key={f.message} className="flex gap-2">
              <span aria-hidden>⚠</span>
              <span>{f.message}</span>
            </li>
          ))}
        </ul>
      )}

      {info.length > 0 && (
        <p className="mt-2 pl-10 text-xs text-muted">{info.map((f) => f.message).join(" ")}</p>
      )}

      <Link
        href={`/listing/${l.id}${query}`}
        aria-label={`See the math for ${l.address}`}
        className="mt-2 ml-10 inline-block py-2 text-sm font-medium text-accent hover:underline"
      >
        See the math →
      </Link>
    </article>
  );
}
